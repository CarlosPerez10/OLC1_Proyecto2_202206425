"""
================================================================================
                    API REST - InsightCluster Backend
================================================================================

API Flask para comunicación entre el frontend y el módulo de Machine Learning.

ENDPOINTS DISPONIBLES:
======================
POST /api/upload         - Cargar archivo de datos
POST /api/preprocess     - Preprocesar datos cargados
POST /api/train          - Entrenar modelo de clustering
GET  /api/results        - Obtener resultados del clustering
GET  /api/metrics        - Obtener métricas de evaluación
GET  /api/clusters       - Obtener información por cluster
POST /api/export         - Exportar resultados
GET  /api/health         - Estado del servidor

AUTOR: Persona 2 - Machine Learning Engineer
FECHA: Diciembre 2025
================================================================================
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import numpy as np
import pandas as pd
import json
import os
import sys
import tempfile
from datetime import datetime
from typing import Dict, Any, Optional

# Agregar el directorio actual al path para imports
current_dir = os.path.dirname(os.path.abspath(__file__))
if current_dir not in sys.path:
    sys.path.insert(0, current_dir)

# Importar módulos propios
from clustering import (
    KMeans, DBSCAN, HierarchicalClustering, 
    ClusteringFactory, ClusteringConfig, ClusteringResult,
    save_clustering_result, load_clustering_result
)
from evaluation import (
    ClusteringEvaluator, EvaluationMetrics, 
    quick_evaluate, compare_clusterings
)
from preprocessing import (
    DataPreprocessor, DataLoader, DataCleaner,
    PreprocessingResult
)


# ==============================================================================
#                           CONFIGURACIÓN DE LA APP
# ==============================================================================

app = Flask(__name__)
CORS(app)  # Permitir requests desde el frontend (React)

# Configuración
UPLOAD_FOLDER = tempfile.gettempdir()
ALLOWED_EXTENSIONS = {'csv', 'json', 'xlsx', 'xls'}

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50 MB máximo


# ==============================================================================
#                           ESTADO GLOBAL DE LA SESIÓN
# ==============================================================================

class SessionState:
    """
    Mantiene el estado de la sesión actual.
    
    Almacena los datos cargados, resultados del preprocesamiento,
    modelo entrenado y métricas de evaluación.
    """
    
    def __init__(self):
        self.reset()
    
    def reset(self):
        """Reinicia el estado de la sesión."""
        self.raw_data: Optional[pd.DataFrame] = None
        self.preprocessed_data: Optional[PreprocessingResult] = None
        self.clustering_result: Optional[ClusteringResult] = None
        self.evaluation_metrics: Optional[EvaluationMetrics] = None
        self.upload_timestamp: Optional[str] = None
        self.training_timestamp: Optional[str] = None
        self.filepath: Optional[str] = None
    
    def has_data(self) -> bool:
        """Verifica si hay datos cargados."""
        return self.raw_data is not None
    
    def has_preprocessed(self) -> bool:
        """Verifica si hay datos preprocesados."""
        return self.preprocessed_data is not None
    
    def has_model(self) -> bool:
        """Verifica si hay un modelo entrenado."""
        return self.clustering_result is not None


# Estado global de la sesión
session = SessionState()


# ==============================================================================
#                           FUNCIONES AUXILIARES
# ==============================================================================

def allowed_file(filename: str) -> bool:
    """Verifica si el archivo tiene extensión permitida."""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def create_response(success: bool, message: str, data: Any = None) -> dict:
    """Crea una respuesta estándar de la API."""
    response = {
        "success": success,
        "message": message,
        "timestamp": datetime.now().isoformat()
    }
    if data is not None:
        response["data"] = data
    return response


def get_cluster_summary(X: np.ndarray, labels: np.ndarray, 
                        centroids: np.ndarray, feature_names: list) -> list:
    """
    Genera un resumen descriptivo de cada cluster.
    
    Args:
        X: Datos originales
        labels: Etiquetas de cluster
        centroids: Centroides
        feature_names: Nombres de características
        
    Returns:
        Lista con información de cada cluster
    """
    clusters_info = []
    unique_labels = np.unique(labels[labels >= 0])
    
    for cluster_id in unique_labels:
        mask = labels == cluster_id
        cluster_points = X[mask]
        
        # Estadísticas del cluster
        cluster_info = {
            "cluster_id": int(cluster_id),
            "size": int(np.sum(mask)),
            "percentage": round(np.sum(mask) / len(labels) * 100, 2),
            "centroid": {},
            "stats": {}
        }
        
        # Características del centroide
        if centroids is not None:
            for i, feature in enumerate(feature_names[:len(centroids[cluster_id])]):
                cluster_info["centroid"][feature] = round(float(centroids[cluster_id][i]), 4)
        
        # Estadísticas por característica
        for i, feature in enumerate(feature_names[:X.shape[1]]):
            cluster_info["stats"][feature] = {
                "mean": round(float(cluster_points[:, i].mean()), 4),
                "std": round(float(cluster_points[:, i].std()), 4),
                "min": round(float(cluster_points[:, i].min()), 4),
                "max": round(float(cluster_points[:, i].max()), 4)
            }
        
        clusters_info.append(cluster_info)
    
    return clusters_info


# ==============================================================================
#                           ENDPOINTS DE LA API
# ==============================================================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Endpoint de verificación de estado.
    
    Retorna información sobre el estado del servidor y la sesión.
    """
    status = {
        "status": "healthy",
        "server": "InsightCluster ML Backend",
        "version": "1.0.0",
        "session": {
            "has_data": session.has_data(),
            "has_preprocessed": session.has_preprocessed(),
            "has_model": session.has_model(),
            "upload_time": session.upload_timestamp,
            "training_time": session.training_timestamp
        }
    }
    return jsonify(create_response(True, "Server is running", status))


@app.route('/api/upload', methods=['POST'])
def upload_file():
    """
    Endpoint para cargar archivo de datos.
    
    MÉTODO: POST
    BODY: multipart/form-data con campo 'file'
    
    Retorna:
        - Información del archivo cargado
        - Vista previa de los datos
        - Lista de columnas detectadas
    """
    try:
        # Verificar que hay archivo
        if 'file' not in request.files:
            return jsonify(create_response(False, "No se encontró archivo en la solicitud")), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify(create_response(False, "No se seleccionó ningún archivo")), 400
        
        if not allowed_file(file.filename):
            return jsonify(create_response(
                False, 
                f"Formato no permitido. Use: {', '.join(ALLOWED_EXTENSIONS)}"
            )), 400
        
        # Guardar archivo temporalmente
        filename = f"upload_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{file.filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Cargar y validar datos
        df = DataLoader.load(filepath)
        
        # Guardar en sesión
        session.reset()
        session.raw_data = df
        session.filepath = filepath
        session.upload_timestamp = datetime.now().isoformat()
        
        # Preparar respuesta
        data = {
            "filename": file.filename,
            "rows": len(df),
            "columns": len(df.columns),
            "column_names": df.columns.tolist(),
            "column_types": {col: str(df[col].dtype) for col in df.columns},
            "preview": df.head(10).to_dict(orient='records'),
            "null_counts": df.isnull().sum().to_dict()
        }
        
        return jsonify(create_response(True, "Archivo cargado exitosamente", data))
    
    except Exception as e:
        return jsonify(create_response(False, f"Error al cargar archivo: {str(e)}")), 500


@app.route('/api/preprocess', methods=['POST'])
def preprocess_data():
    """
    Endpoint para preprocesar los datos.
    
    MÉTODO: POST
    BODY (JSON):
        - normalization_method: 'standard', 'minmax', 'robust'
        - mode: 'clients' o 'reviews'
        - numeric_columns: lista de columnas numéricas (opcional)
        - text_columns: lista de columnas de texto (opcional)
    
    Retorna:
        - Información del preprocesamiento
        - Registro de operaciones
    """
    try:
        if not session.has_data():
            return jsonify(create_response(
                False, 
                "No hay datos cargados. Use /api/upload primero"
            )), 400
        
        # Obtener parámetros
        params = request.get_json() or {}
        
        normalization = params.get('normalization_method', 'standard')
        mode = params.get('mode', 'clients')
        numeric_cols = params.get('numeric_columns', None)
        text_cols = params.get('text_columns', None)
        
        # Preprocesar
        preprocessor = DataPreprocessor(
            normalization_method=normalization,
            max_tfidf_features=500
        )
        
        result = preprocessor.process(
            session.raw_data,
            numeric_columns=numeric_cols,
            text_columns=text_cols,
            mode=mode
        )
        
        # Guardar en sesión
        session.preprocessed_data = result
        
        # Preparar respuesta
        data = {
            "n_samples": len(result.data_numeric),
            "n_features": result.data_numeric.shape[1] if len(result.data_numeric) > 0 else 0,
            "feature_names": result.feature_names,
            "normalization_method": normalization,
            "mode": mode,
            "preprocessing_log": result.preprocessing_log
        }
        
        return jsonify(create_response(True, "Datos preprocesados exitosamente", data))
    
    except Exception as e:
        return jsonify(create_response(False, f"Error en preprocesamiento: {str(e)}")), 500


@app.route('/api/train', methods=['POST'])
def train_model():
    """
    Endpoint para entrenar el modelo de clustering.
    
    MÉTODO: POST
    BODY (JSON):
        - algorithm: 'kmeans', 'dbscan', 'hierarchical'
        - n_clusters: número de clusters (K-Means, Hierarchical)
        - max_iterations: máximo de iteraciones (K-Means)
        - distance_metric: 'euclidean', 'manhattan', 'cosine'
        - eps: radio de vecindad (DBSCAN)
        - min_samples: mínimo de puntos (DBSCAN)
    
    Retorna:
        - Resultados del clustering
        - Métricas de evaluación
    """
    try:
        if not session.has_preprocessed():
            return jsonify(create_response(
                False,
                "No hay datos preprocesados. Use /api/preprocess primero"
            )), 400
        
        # Obtener parámetros
        params = request.get_json() or {}
        
        algorithm = params.get('algorithm', 'kmeans')
        n_clusters = params.get('n_clusters', 3)
        max_iterations = params.get('max_iterations', 100)
        distance_metric = params.get('distance_metric', 'euclidean')
        eps = params.get('eps', 0.5)
        min_samples = params.get('min_samples', 5)
        random_state = params.get('random_state', 42)
        
        # Crear configuración
        config = ClusteringConfig(
            n_clusters=n_clusters,
            max_iterations=max_iterations,
            distance_metric=distance_metric,
            eps=eps,
            min_samples=min_samples,
            random_state=random_state
        )
        
        # Crear y entrenar modelo
        model = ClusteringFactory.create(algorithm, config)
        X = session.preprocessed_data.data_numeric
        
        clustering_result = model.fit(X)
        
        # Evaluar
        evaluator = ClusteringEvaluator()
        metrics = evaluator.evaluate(X, clustering_result.labels, clustering_result.centroids)
        
        # Guardar en sesión
        session.clustering_result = clustering_result
        session.evaluation_metrics = metrics
        session.training_timestamp = datetime.now().isoformat()
        
        # Resumen de clusters
        clusters_summary = get_cluster_summary(
            X, 
            clustering_result.labels,
            clustering_result.centroids,
            session.preprocessed_data.feature_names
        )
        
        # Preparar respuesta
        data = {
            "algorithm": algorithm,
            "n_clusters": clustering_result.n_clusters,
            "n_iterations": clustering_result.n_iterations,
            "config": clustering_result.config,
            "metrics": metrics.to_dict(),
            "cluster_distribution": {
                str(i): int(np.sum(clustering_result.labels == i))
                for i in np.unique(clustering_result.labels)
            },
            "clusters_summary": clusters_summary
        }
        
        return jsonify(create_response(True, "Modelo entrenado exitosamente", data))
    
    except Exception as e:
        return jsonify(create_response(False, f"Error en entrenamiento: {str(e)}")), 500


@app.route('/api/results', methods=['GET'])
def get_results():
    """
    Endpoint para obtener los resultados del clustering.
    
    MÉTODO: GET
    
    Retorna:
        - Labels asignados
        - Centroides
        - Datos con clusters asignados
    """
    try:
        if not session.has_model():
            return jsonify(create_response(
                False,
                "No hay modelo entrenado. Use /api/train primero"
            )), 400
        
        result = session.clustering_result
        
        # Agregar labels al DataFrame original
        df_with_clusters = session.preprocessed_data.original_data.copy()
        df_with_clusters['cluster'] = result.labels
        
        data = {
            "labels": result.labels.tolist(),
            "n_clusters": result.n_clusters,
            "data_with_clusters": df_with_clusters.to_dict(orient='records')
        }
        
        if result.centroids is not None:
            data["centroids"] = result.centroids.tolist()
        
        return jsonify(create_response(True, "Resultados obtenidos", data))
    
    except Exception as e:
        return jsonify(create_response(False, f"Error: {str(e)}")), 500


@app.route('/api/metrics', methods=['GET'])
def get_metrics():
    """
    Endpoint para obtener las métricas de evaluación.
    
    MÉTODO: GET
    
    Retorna:
        - Inercia
        - Silhouette Score
        - Calinski-Harabasz
        - Davies-Bouldin
    """
    try:
        if not session.has_model():
            return jsonify(create_response(
                False,
                "No hay modelo entrenado"
            )), 400
        
        metrics = session.evaluation_metrics
        
        data = {
            "metrics": metrics.to_dict(),
            "interpretation": {
                "inertia": "Mide la compactitud de los clusters. Menor = mejor.",
                "silhouette_score": "Balance entre cohesión y separación. Rango [-1, 1], mayor = mejor.",
                "calinski_harabasz": "Ratio de varianza entre/dentro clusters. Mayor = mejor.",
                "davies_bouldin": "Similaridad entre clusters. Menor = mejor."
            },
            "report": session.evaluation_metrics.summary()
        }
        
        return jsonify(create_response(True, "Métricas obtenidas", data))
    
    except Exception as e:
        return jsonify(create_response(False, f"Error: {str(e)}")), 500


@app.route('/api/clusters', methods=['GET'])
def get_clusters_info():
    """
    Endpoint para obtener información detallada de cada cluster.
    
    MÉTODO: GET
    QUERY PARAMS:
        - cluster_id: ID específico del cluster (opcional)
    
    Retorna:
        - Información por cluster
        - Estadísticas
        - Características dominantes
    """
    try:
        if not session.has_model():
            return jsonify(create_response(
                False,
                "No hay modelo entrenado"
            )), 400
        
        cluster_id = request.args.get('cluster_id', None)
        
        X = session.preprocessed_data.data_numeric
        labels = session.clustering_result.labels
        centroids = session.clustering_result.centroids
        feature_names = session.preprocessed_data.feature_names
        
        clusters_info = get_cluster_summary(X, labels, centroids, feature_names)
        
        if cluster_id is not None:
            cluster_id = int(cluster_id)
            clusters_info = [c for c in clusters_info if c['cluster_id'] == cluster_id]
        
        return jsonify(create_response(True, "Información de clusters", {
            "clusters": clusters_info,
            "total_clusters": session.clustering_result.n_clusters
        }))
    
    except Exception as e:
        return jsonify(create_response(False, f"Error: {str(e)}")), 500


@app.route('/api/export', methods=['POST'])
def export_results():
    """
    Endpoint para exportar los resultados.
    
    MÉTODO: POST
    BODY (JSON):
        - format: 'csv' o 'json'
        - include_metrics: boolean
    
    Retorna:
        - Archivo descargable
    """
    try:
        if not session.has_model():
            return jsonify(create_response(
                False,
                "No hay modelo entrenado"
            )), 400
        
        params = request.get_json() or {}
        export_format = params.get('format', 'csv')
        include_metrics = params.get('include_metrics', True)
        
        # Preparar datos
        df = session.preprocessed_data.original_data.copy()
        df['cluster'] = session.clustering_result.labels
        
        # Generar archivo
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        
        if export_format == 'csv':
            filename = f"clustering_results_{timestamp}.csv"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            df.to_csv(filepath, index=False)
        else:
            filename = f"clustering_results_{timestamp}.json"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            
            export_data = {
                "data": df.to_dict(orient='records'),
                "algorithm": session.clustering_result.algorithm,
                "config": session.clustering_result.config
            }
            
            if include_metrics:
                export_data["metrics"] = session.evaluation_metrics.to_dict()
            
            with open(filepath, 'w') as f:
                json.dump(export_data, f, indent=2)
        
        return send_file(
            filepath,
            as_attachment=True,
            download_name=filename
        )
    
    except Exception as e:
        return jsonify(create_response(False, f"Error en exportación: {str(e)}")), 500


@app.route('/api/clear', methods=['POST'])
def clear_session():
    """
    Endpoint para limpiar la sesión actual.
    
    MÉTODO: POST
    
    Reinicia todos los datos y resultados.
    """
    session.reset()
    return jsonify(create_response(True, "Sesión limpiada exitosamente"))


@app.route('/api/algorithms', methods=['GET'])
def get_available_algorithms():
    """
    Endpoint para obtener los algoritmos disponibles.
    
    MÉTODO: GET
    
    Retorna lista de algoritmos con sus parámetros.
    """
    algorithms = {
        "kmeans": {
            "name": "K-Means",
            "description": "Agrupa datos en K clusters basándose en centroides",
            "parameters": {
                "n_clusters": {"type": "int", "default": 3, "min": 2, "max": 20},
                "max_iterations": {"type": "int", "default": 100, "min": 10, "max": 500},
                "distance_metric": {
                    "type": "select", 
                    "default": "euclidean",
                    "options": ["euclidean", "manhattan", "cosine"]
                }
            },
            "recommended_for": "Clusters esféricos, número conocido de grupos"
        },
        "dbscan": {
            "name": "DBSCAN",
            "description": "Clustering basado en densidad, detecta outliers",
            "parameters": {
                "eps": {"type": "float", "default": 0.5, "min": 0.1, "max": 5.0},
                "min_samples": {"type": "int", "default": 5, "min": 2, "max": 50}
            },
            "recommended_for": "Clusters de forma irregular, datos con ruido"
        },
        "hierarchical": {
            "name": "Clustering Jerárquico",
            "description": "Construye jerarquía de clusters de forma aglomerativa",
            "parameters": {
                "n_clusters": {"type": "int", "default": 3, "min": 2, "max": 20}
            },
            "recommended_for": "Visualizar estructura jerárquica de datos"
        }
    }
    
    return jsonify(create_response(True, "Algoritmos disponibles", algorithms))


@app.route('/api/find-optimal-k', methods=['POST'])
def find_optimal_k():
    """
    Endpoint para encontrar el número óptimo de clusters.
    
    MÉTODO: POST
    BODY (JSON):
        - k_min: K mínimo a evaluar
        - k_max: K máximo a evaluar
        - method: 'silhouette', 'calinski', 'davies', 'elbow'
    
    Retorna:
        - K óptimo recomendado
        - Métricas para cada K
    """
    try:
        if not session.has_preprocessed():
            return jsonify(create_response(
                False,
                "No hay datos preprocesados"
            )), 400
        
        params = request.get_json() or {}
        k_min = params.get('k_min', 2)
        k_max = params.get('k_max', 10)
        method = params.get('method', 'silhouette')
        
        X = session.preprocessed_data.data_numeric
        evaluator = ClusteringEvaluator()
        
        # Evaluar diferentes valores de K
        results = {}
        for k in range(k_min, k_max + 1):
            kmeans = KMeans(n_clusters=k)
            result = kmeans.fit(X)
            metrics = evaluator.evaluate(X, result.labels, result.centroids)
            results[k] = metrics.to_dict()
        
        # Encontrar óptimo
        if method == 'silhouette':
            optimal_k = max(results.keys(), 
                           key=lambda k: results[k]['silhouette_score'])
        elif method == 'calinski':
            optimal_k = max(results.keys(),
                           key=lambda k: results[k]['calinski_harabasz'])
        elif method == 'davies':
            optimal_k = min(results.keys(),
                           key=lambda k: results[k]['davies_bouldin'])
        else:  # elbow
            # Simplificado: buscar mayor cambio en inercia
            ks = sorted(results.keys())
            if len(ks) >= 3:
                changes = []
                for i in range(1, len(ks) - 1):
                    prev_inertia = results[ks[i-1]]['inertia']
                    curr_inertia = results[ks[i]]['inertia']
                    next_inertia = results[ks[i+1]]['inertia']
                    change = (prev_inertia - curr_inertia) - (curr_inertia - next_inertia)
                    changes.append((ks[i], change))
                optimal_k = max(changes, key=lambda x: x[1])[0]
            else:
                optimal_k = ks[0]
        
        data = {
            "optimal_k": optimal_k,
            "method": method,
            "all_results": results,
            "recommendation": f"Se recomienda usar K={optimal_k} según el método {method}"
        }
        
        return jsonify(create_response(True, f"K óptimo encontrado: {optimal_k}", data))
    
    except Exception as e:
        return jsonify(create_response(False, f"Error: {str(e)}")), 500


# ==============================================================================
#                           PUNTO DE ENTRADA
# ==============================================================================

if __name__ == '__main__':
    print("=" * 60)
    print("     InsightCluster - ML Backend Server")
    print("=" * 60)
    print("\n📍 Endpoints disponibles:")
    print("   POST /api/upload         - Cargar archivo")
    print("   POST /api/preprocess     - Preprocesar datos")
    print("   POST /api/train          - Entrenar modelo")
    print("   GET  /api/results        - Obtener resultados")
    print("   GET  /api/metrics        - Obtener métricas")
    print("   GET  /api/clusters       - Info de clusters")
    print("   POST /api/export         - Exportar resultados")
    print("   GET  /api/health         - Estado del servidor")
    print("   GET  /api/algorithms     - Algoritmos disponibles")
    print("   POST /api/find-optimal-k - Encontrar K óptimo")
    print("   POST /api/clear          - Limpiar sesión")
    print("\n" + "=" * 60)
    
    # Ejecutar servidor
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True
    )
