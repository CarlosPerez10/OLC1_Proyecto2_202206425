"""
================================================================================
                    MÓDULO DE EVALUACIÓN - InsightCluster
================================================================================

Este módulo implementa las métricas de evaluación interna para validar
la calidad de los clusters generados.

MÉTRICAS IMPLEMENTADAS:
    1. Inercia (Within-Cluster Sum of Squares)
    2. Coeficiente de Silueta (Silhouette Score)
    3. Índice Calinski-Harabasz
    4. Índice Davies-Bouldin

IMPORTANCIA DE LA EVALUACIÓN:
=============================
Como usamos aprendizaje NO supervisado, no tenemos etiquetas "correctas"
para comparar. Por eso usamos métricas INTERNAS que miden:
- Cohesión: ¿Qué tan compactos son los clusters?
- Separación: ¿Qué tan lejos están los clusters entre sí?

Un buen clustering tiene ALTA cohesión y ALTA separación.

AUTOR: Persona 2 - Machine Learning Engineer
FECHA: Diciembre 2025
================================================================================
"""

import numpy as np
from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass


# ==============================================================================
#                           RESULTADOS DE EVALUACIÓN
# ==============================================================================

@dataclass
class EvaluationMetrics:
    """
    Contenedor para todas las métricas de evaluación.
    
    Atributos:
        inertia: Suma de distancias cuadradas intra-cluster (menor = mejor)
        silhouette_score: Coeficiente de silueta (-1 a 1, mayor = mejor)
        calinski_harabasz: Índice CH (mayor = mejor)
        davies_bouldin: Índice DB (menor = mejor)
        n_clusters: Número de clusters evaluados
        n_samples: Número de muestras totales
    """
    inertia: float
    silhouette_score: float
    calinski_harabasz: float
    davies_bouldin: float
    n_clusters: int
    n_samples: int
    
    def to_dict(self) -> dict:
        """Convierte las métricas a diccionario para JSON/API."""
        return {
            "inertia": round(self.inertia, 4),
            "silhouette_score": round(self.silhouette_score, 4),
            "calinski_harabasz": round(self.calinski_harabasz, 4),
            "davies_bouldin": round(self.davies_bouldin, 4),
            "n_clusters": self.n_clusters,
            "n_samples": self.n_samples
        }
    
    def summary(self) -> str:
        """Genera un resumen legible de las métricas."""
        return f"""
╔══════════════════════════════════════════════════════════════╗
║              MÉTRICAS DE EVALUACIÓN DEL CLUSTERING           ║
╠══════════════════════════════════════════════════════════════╣
║  Clusters: {self.n_clusters:5d}          Muestras: {self.n_samples:5d}             ║
╠══════════════════════════════════════════════════════════════╣
║  📊 Inercia:              {self.inertia:12.4f}  (menor = mejor)    ║
║  📊 Silhouette Score:     {self.silhouette_score:12.4f}  (mayor = mejor)    ║
║  📊 Calinski-Harabasz:    {self.calinski_harabasz:12.4f}  (mayor = mejor)    ║
║  📊 Davies-Bouldin:       {self.davies_bouldin:12.4f}  (menor = mejor)    ║
╚══════════════════════════════════════════════════════════════╝
"""


# ==============================================================================
#                              INERCIA (SSE)
# ==============================================================================

def calculate_inertia(X: np.ndarray, labels: np.ndarray, 
                      centroids: np.ndarray) -> float:
    """
    Calcula la Inercia (Within-Cluster Sum of Squares - WCSS).
    
    ¿QUÉ ES LA INERCIA?
    ===================
    La inercia mide qué tan compactos son los clusters.
    Es la suma de las distancias cuadradas de cada punto
    al centroide de su cluster asignado.
    
    FÓRMULA:
    ========
    Inercia = Σᵢ Σₓ∈Cᵢ ||x - μᵢ||²
    
    Donde:
    - Cᵢ = conjunto de puntos en cluster i
    - μᵢ = centroide del cluster i
    - ||...||² = distancia euclidiana al cuadrado
    
    INTERPRETACIÓN:
    ===============
    - Inercia BAJA → Clusters compactos (BUENO ✓)
    - Inercia ALTA → Clusters dispersos (MALO ✗)
    
    NOTA: La inercia siempre disminuye al aumentar K.
    Por eso no sirve para comparar diferentes números de clusters.
    Usar el "método del codo" para encontrar K óptimo.
    
    MÉTODO DEL CODO:
    ================
    1. Calcular inercia para K = 1, 2, 3, ...
    2. Graficar K vs Inercia
    3. Buscar el "codo" donde la inercia deja de bajar significativamente
    4. Ese K es una buena elección
    
    Args:
        X: Datos de entrada (n_samples, n_features)
        labels: Etiquetas de cluster para cada punto
        centroids: Centroides de cada cluster (n_clusters, n_features)
        
    Returns:
        Valor de inercia (float)
        
    Ejemplo:
        >>> inertia = calculate_inertia(data, labels, centroids)
        >>> print(f"Inercia: {inertia:.2f}")
    """
    inertia = 0.0
    
    for i in range(len(X)):
        cluster_id = labels[i]
        # Distancia euclidiana al cuadrado
        distance_squared = np.sum((X[i] - centroids[cluster_id]) ** 2)
        inertia += distance_squared
    
    return inertia


def calculate_inertia_per_cluster(X: np.ndarray, labels: np.ndarray,
                                   centroids: np.ndarray) -> Dict[int, float]:
    """
    Calcula la inercia individual para cada cluster.
    
    Útil para identificar clusters problemáticos (muy dispersos).
    
    Args:
        X: Datos de entrada
        labels: Etiquetas de cluster
        centroids: Centroides
        
    Returns:
        Diccionario {cluster_id: inercia}
    """
    n_clusters = len(centroids)
    cluster_inertia = {k: 0.0 for k in range(n_clusters)}
    
    for i in range(len(X)):
        cluster_id = labels[i]
        distance_squared = np.sum((X[i] - centroids[cluster_id]) ** 2)
        cluster_inertia[cluster_id] += distance_squared
    
    return cluster_inertia


# ==============================================================================
#                         COEFICIENTE DE SILUETA
# ==============================================================================

def calculate_silhouette_sample(X: np.ndarray, labels: np.ndarray,
                                 sample_idx: int) -> float:
    """
    Calcula el coeficiente de silueta para una muestra individual.
    
    FÓRMULA:
    ========
    s(i) = (b(i) - a(i)) / max(a(i), b(i))
    
    Donde:
    - a(i) = distancia promedio a otros puntos del MISMO cluster (cohesión)
    - b(i) = distancia promedio al cluster MÁS CERCANO diferente (separación)
    
    Args:
        X: Datos de entrada
        labels: Etiquetas de cluster
        sample_idx: Índice de la muestra
        
    Returns:
        Coeficiente de silueta para esa muestra (-1 a 1)
    """
    current_label = labels[sample_idx]
    current_point = X[sample_idx]
    
    # Encontrar todos los clusters únicos
    unique_labels = np.unique(labels)
    unique_labels = unique_labels[unique_labels >= 0]  # Excluir ruido (-1)
    
    # Calcular a(i): distancia promedio intra-cluster
    same_cluster_mask = (labels == current_label) & (np.arange(len(X)) != sample_idx)
    same_cluster_points = X[same_cluster_mask]
    
    if len(same_cluster_points) == 0:
        return 0.0  # Único punto en el cluster
    
    a_i = np.mean([np.sqrt(np.sum((current_point - p) ** 2)) 
                   for p in same_cluster_points])
    
    # Calcular b(i): distancia promedio al cluster más cercano
    b_i = float('inf')
    
    for other_label in unique_labels:
        if other_label == current_label:
            continue
            
        other_cluster_points = X[labels == other_label]
        if len(other_cluster_points) == 0:
            continue
            
        avg_distance = np.mean([np.sqrt(np.sum((current_point - p) ** 2))
                                for p in other_cluster_points])
        b_i = min(b_i, avg_distance)
    
    if b_i == float('inf'):
        return 0.0  # Solo hay un cluster
    
    # Calcular silueta
    silhouette = (b_i - a_i) / max(a_i, b_i) if max(a_i, b_i) > 0 else 0.0
    
    return silhouette


def calculate_silhouette_score(X: np.ndarray, labels: np.ndarray) -> float:
    """
    Calcula el Coeficiente de Silueta promedio para todo el clustering.
    
    ¿QUÉ ES EL COEFICIENTE DE SILUETA?
    ==================================
    Mide qué tan similar es cada punto a su propio cluster comparado
    con otros clusters. Combina cohesión y separación en una métrica.
    
    FÓRMULA PARA CADA PUNTO:
    ========================
    s(i) = (b(i) - a(i)) / max(a(i), b(i))
    
    Donde:
    - a(i) = distancia promedio a puntos del MISMO cluster (cohesión)
    - b(i) = distancia promedio al cluster VECINO más cercano (separación)
    
    INTERPRETACIÓN:
    ===============
    - s(i) ≈ +1 → El punto está bien agrupado (muy bueno ✓)
    - s(i) ≈  0 → El punto está en el límite entre clusters
    - s(i) ≈ -1 → El punto está en el cluster equivocado (muy malo ✗)
    
    INTERPRETACIÓN DEL PROMEDIO:
    ============================
    - 0.71 - 1.00: Estructura fuerte
    - 0.51 - 0.70: Estructura razonable
    - 0.26 - 0.50: Estructura débil
    - < 0.25: Sin estructura significativa
    
    VENTAJAS:
    =========
    - No requiere centroides (funciona con DBSCAN)
    - Valor normalizado (-1 a 1) fácil de interpretar
    - Sirve para comparar diferentes números de K
    
    Args:
        X: Datos de entrada (n_samples, n_features)
        labels: Etiquetas de cluster para cada punto
        
    Returns:
        Coeficiente de silueta promedio (-1 a 1)
        
    Ejemplo:
        >>> score = calculate_silhouette_score(data, labels)
        >>> print(f"Silhouette: {score:.3f}")
    """
    X = np.array(X)
    labels = np.array(labels)
    
    # Excluir puntos de ruido si existen
    valid_mask = labels >= 0
    X_valid = X[valid_mask]
    labels_valid = labels[valid_mask]
    
    if len(X_valid) == 0:
        return 0.0
    
    # Verificar que hay más de un cluster
    unique_labels = np.unique(labels_valid)
    if len(unique_labels) <= 1:
        return 0.0  # No se puede calcular con un solo cluster
    
    # Calcular silueta para cada muestra
    silhouette_values = []
    
    for i in range(len(X_valid)):
        s_i = calculate_silhouette_sample(X_valid, labels_valid, i)
        silhouette_values.append(s_i)
    
    # Promedio de todas las siluetas
    return np.mean(silhouette_values)


def calculate_silhouette_per_cluster(X: np.ndarray, 
                                      labels: np.ndarray) -> Dict[int, float]:
    """
    Calcula el coeficiente de silueta promedio por cluster.
    
    Útil para identificar clusters problemáticos.
    
    Args:
        X: Datos de entrada
        labels: Etiquetas de cluster
        
    Returns:
        Diccionario {cluster_id: silhouette_promedio}
    """
    X = np.array(X)
    labels = np.array(labels)
    
    unique_labels = np.unique(labels)
    unique_labels = unique_labels[unique_labels >= 0]
    
    cluster_silhouettes = {}
    
    for cluster_id in unique_labels:
        cluster_mask = labels == cluster_id
        cluster_indices = np.where(cluster_mask)[0]
        
        silhouettes = []
        for idx in cluster_indices:
            s_i = calculate_silhouette_sample(X, labels, idx)
            silhouettes.append(s_i)
        
        cluster_silhouettes[int(cluster_id)] = np.mean(silhouettes) if silhouettes else 0.0
    
    return cluster_silhouettes


# ==============================================================================
#                         ÍNDICE CALINSKI-HARABASZ
# ==============================================================================

def calculate_calinski_harabasz(X: np.ndarray, labels: np.ndarray,
                                 centroids: np.ndarray = None) -> float:
    """
    Calcula el Índice Calinski-Harabasz (Variance Ratio Criterion).
    
    ¿QUÉ ES?
    ========
    También llamado "Variance Ratio Criterion".
    Mide la relación entre la dispersión entre-clusters y 
    la dispersión dentro de los clusters.
    
    FÓRMULA:
    ========
    CH = [SSB / (k - 1)] / [SSW / (n - k)]
    
    Donde:
    - SSB = Suma de cuadrados entre-clusters (dispersión de centroides)
    - SSW = Suma de cuadrados dentro-clusters (inercia)
    - k = número de clusters
    - n = número de muestras
    
    DESGLOSE:
    =========
    SSB = Σᵢ nᵢ × ||μᵢ - μ||²
    SSW = Σᵢ Σₓ∈Cᵢ ||x - μᵢ||²
    
    Donde:
    - nᵢ = número de puntos en cluster i
    - μᵢ = centroide del cluster i
    - μ = centroide global (media de todos los datos)
    
    INTERPRETACIÓN:
    ===============
    - CH ALTO → Clusters bien definidos (densos y separados) ✓
    - CH BAJO → Clusters superpuestos o dispersos ✗
    
    No tiene límite superior; valores más altos son mejores.
    Útil para comparar diferentes valores de K.
    
    Args:
        X: Datos de entrada
        labels: Etiquetas de cluster
        centroids: Centroides (opcional, se calculan si no se proporcionan)
        
    Returns:
        Índice Calinski-Harabasz (mayor = mejor)
        
    Ejemplo:
        >>> ch = calculate_calinski_harabasz(data, labels, centroids)
        >>> print(f"Calinski-Harabasz: {ch:.2f}")
    """
    X = np.array(X)
    labels = np.array(labels)
    
    # Excluir ruido
    valid_mask = labels >= 0
    X = X[valid_mask]
    labels = labels[valid_mask]
    
    n_samples = len(X)
    unique_labels = np.unique(labels)
    n_clusters = len(unique_labels)
    
    if n_clusters <= 1 or n_samples <= n_clusters:
        return 0.0
    
    # Calcular centroide global
    global_centroid = X.mean(axis=0)
    
    # Calcular centroides de cada cluster si no se proporcionan
    if centroids is None:
        centroids = np.zeros((n_clusters, X.shape[1]))
        for i, label in enumerate(unique_labels):
            cluster_points = X[labels == label]
            centroids[i] = cluster_points.mean(axis=0)
    
    # Calcular SSB (Between-cluster Sum of Squares)
    ssb = 0.0
    for i, label in enumerate(unique_labels):
        n_points = np.sum(labels == label)
        centroid_diff = centroids[i] - global_centroid
        ssb += n_points * np.sum(centroid_diff ** 2)
    
    # Calcular SSW (Within-cluster Sum of Squares) = Inercia
    ssw = 0.0
    for i, label in enumerate(unique_labels):
        cluster_points = X[labels == label]
        for point in cluster_points:
            ssw += np.sum((point - centroids[i]) ** 2)
    
    # Calcular índice CH
    if ssw == 0:
        return float('inf')  # Clusters perfectos
    
    ch = (ssb / (n_clusters - 1)) / (ssw / (n_samples - n_clusters))
    
    return ch


# ==============================================================================
#                         ÍNDICE DAVIES-BOULDIN
# ==============================================================================

def calculate_davies_bouldin(X: np.ndarray, labels: np.ndarray,
                              centroids: np.ndarray = None) -> float:
    """
    Calcula el Índice Davies-Bouldin.
    
    ¿QUÉ ES?
    ========
    Mide la similaridad promedio entre cada cluster y su cluster
    más similar. Un cluster es "similar" si está cerca y es disperso.
    
    FÓRMULA:
    ========
    DB = (1/k) × Σᵢ max(j≠i) Rᵢⱼ
    
    Donde:
    Rᵢⱼ = (Sᵢ + Sⱼ) / Dᵢⱼ
    
    - Sᵢ = dispersión del cluster i (distancia promedio al centroide)
    - Dᵢⱼ = distancia entre centroides de clusters i y j
    
    INTUICIÓN:
    ==========
    - Sᵢ ALTO = cluster disperso (malo)
    - Dᵢⱼ BAJO = centroides cercanos (malo)
    - Rᵢⱼ ALTO = clusters similares/superpuestos (malo)
    
    INTERPRETACIÓN:
    ===============
    - DB BAJO → Clusters bien separados y compactos ✓
    - DB ALTO → Clusters superpuestos o dispersos ✗
    
    Valor mínimo es 0 (clustering perfecto).
    No tiene límite superior.
    
    Args:
        X: Datos de entrada
        labels: Etiquetas de cluster
        centroids: Centroides (opcional)
        
    Returns:
        Índice Davies-Bouldin (menor = mejor)
        
    Ejemplo:
        >>> db = calculate_davies_bouldin(data, labels, centroids)
        >>> print(f"Davies-Bouldin: {db:.2f}")
    """
    X = np.array(X)
    labels = np.array(labels)
    
    # Excluir ruido
    valid_mask = labels >= 0
    X = X[valid_mask]
    labels = labels[valid_mask]
    
    unique_labels = np.unique(labels)
    n_clusters = len(unique_labels)
    
    if n_clusters <= 1:
        return 0.0
    
    # Calcular centroides si no se proporcionan
    if centroids is None:
        centroids = np.zeros((n_clusters, X.shape[1]))
        for i, label in enumerate(unique_labels):
            cluster_points = X[labels == label]
            centroids[i] = cluster_points.mean(axis=0)
    
    # Calcular dispersión de cada cluster (S_i)
    dispersions = np.zeros(n_clusters)
    for i, label in enumerate(unique_labels):
        cluster_points = X[labels == label]
        if len(cluster_points) > 0:
            # Distancia promedio al centroide
            distances = [np.sqrt(np.sum((p - centroids[i]) ** 2)) 
                        for p in cluster_points]
            dispersions[i] = np.mean(distances)
    
    # Calcular R_ij para cada par de clusters
    db_values = []
    
    for i in range(n_clusters):
        max_r = 0.0
        
        for j in range(n_clusters):
            if i != j:
                # Distancia entre centroides
                centroid_distance = np.sqrt(np.sum((centroids[i] - centroids[j]) ** 2))
                
                if centroid_distance > 0:
                    r_ij = (dispersions[i] + dispersions[j]) / centroid_distance
                    max_r = max(max_r, r_ij)
        
        db_values.append(max_r)
    
    # Promedio de todos los R máximos
    return np.mean(db_values)


# ==============================================================================
#                         EVALUADOR COMPLETO
# ==============================================================================

class ClusteringEvaluator:
    """
    Evaluador completo de modelos de clustering.
    
    Esta clase proporciona una interfaz unificada para calcular
    todas las métricas de evaluación y generar reportes.
    
    MÉTRICAS INCLUIDAS:
    ===================
    1. Inercia: Compactitud de clusters (menor = mejor)
    2. Silhouette: Balance cohesión/separación (-1 a 1, mayor = mejor)
    3. Calinski-Harabasz: Ratio de varianza (mayor = mejor)
    4. Davies-Bouldin: Similaridad entre clusters (menor = mejor)
    
    Ejemplo de uso:
        >>> evaluator = ClusteringEvaluator()
        >>> metrics = evaluator.evaluate(data, labels, centroids)
        >>> print(metrics.summary())
    """
    
    def __init__(self):
        """Inicializa el evaluador."""
        pass
    
    def evaluate(self, X: np.ndarray, labels: np.ndarray,
                 centroids: np.ndarray = None) -> EvaluationMetrics:
        """
        Evalúa el clustering calculando todas las métricas.
        
        Args:
            X: Datos de entrada (n_samples, n_features)
            labels: Etiquetas de cluster asignadas
            centroids: Centroides de cada cluster (opcional para algunas métricas)
            
        Returns:
            EvaluationMetrics con todas las métricas calculadas
        """
        X = np.array(X)
        labels = np.array(labels)
        
        # Información básica
        n_samples = len(X)
        unique_labels = np.unique(labels)
        n_clusters = len(unique_labels[unique_labels >= 0])
        
        print("📊 Calculando métricas de evaluación...")
        
        # Filtrar datos válidos (sin ruido)
        valid_mask = labels >= 0
        X_valid = X[valid_mask]
        labels_valid = labels[valid_mask]
        
        # Remapear labels para que sean consecutivos (0, 1, 2, ...)
        unique_valid_labels = np.unique(labels_valid)
        label_mapping = {old: new for new, old in enumerate(unique_valid_labels)}
        labels_remapped = np.array([label_mapping[l] for l in labels_valid])
        
        # Calcular centroides si no se proporcionan
        if centroids is None:
            centroids = np.zeros((n_clusters, X.shape[1]))
            for new_idx, old_label in enumerate(unique_valid_labels):
                cluster_points = X[labels == old_label]
                if len(cluster_points) > 0:
                    centroids[new_idx] = cluster_points.mean(axis=0)
        
        # 1. Inercia
        print("   → Calculando Inercia...")
        inertia = calculate_inertia(X_valid, labels_remapped, centroids)
        
        # 2. Silhouette Score
        print("   → Calculando Silhouette Score...")
        silhouette = calculate_silhouette_score(X, labels)
        
        # 3. Calinski-Harabasz
        print("   → Calculando Calinski-Harabasz...")
        calinski = calculate_calinski_harabasz(X, labels, centroids)
        
        # 4. Davies-Bouldin
        print("   → Calculando Davies-Bouldin...")
        davies = calculate_davies_bouldin(X, labels, centroids)
        
        print("✅ Evaluación completada!")
        
        return EvaluationMetrics(
            inertia=inertia,
            silhouette_score=silhouette,
            calinski_harabasz=calinski,
            davies_bouldin=davies,
            n_clusters=n_clusters,
            n_samples=n_samples
        )
    
    def evaluate_multiple_k(self, X: np.ndarray, 
                            k_range: range = range(2, 11)) -> Dict[int, EvaluationMetrics]:
        """
        Evalúa el clustering para múltiples valores de K.
        
        Útil para el "método del codo" y encontrar el K óptimo.
        
        Args:
            X: Datos de entrada
            k_range: Rango de valores de K a evaluar
            
        Returns:
            Diccionario {k: métricas}
        """
        from .clustering import KMeans
        
        results = {}
        
        print(f"📊 Evaluando K = {list(k_range)}")
        
        for k in k_range:
            print(f"\n--- K = {k} ---")
            kmeans = KMeans(n_clusters=k)
            clustering_result = kmeans.fit(X)
            metrics = self.evaluate(X, clustering_result.labels, 
                                   clustering_result.centroids)
            results[k] = metrics
        
        return results
    
    def find_optimal_k(self, X: np.ndarray, 
                       k_range: range = range(2, 11),
                       method: str = "silhouette") -> int:
        """
        Encuentra el número óptimo de clusters.
        
        MÉTODOS DISPONIBLES:
        ====================
        - "silhouette": Maximiza el coeficiente de silueta
        - "calinski": Maximiza el índice Calinski-Harabasz
        - "davies": Minimiza el índice Davies-Bouldin
        - "elbow": Método del codo (busca punto de inflexión en inercia)
        
        Args:
            X: Datos de entrada
            k_range: Rango de K a evaluar
            method: Método de selección
            
        Returns:
            Número óptimo de clusters
        """
        results = self.evaluate_multiple_k(X, k_range)
        
        if method == "silhouette":
            # Maximizar silhouette
            best_k = max(results.keys(), 
                        key=lambda k: results[k].silhouette_score)
        
        elif method == "calinski":
            # Maximizar Calinski-Harabasz
            best_k = max(results.keys(),
                        key=lambda k: results[k].calinski_harabasz)
        
        elif method == "davies":
            # Minimizar Davies-Bouldin
            best_k = min(results.keys(),
                        key=lambda k: results[k].davies_bouldin)
        
        elif method == "elbow":
            # Método del codo: buscar punto de inflexión
            ks = sorted(results.keys())
            inertias = [results[k].inertia for k in ks]
            
            # Calcular segunda derivada para encontrar el codo
            if len(ks) >= 3:
                second_derivatives = []
                for i in range(1, len(ks) - 1):
                    d2 = inertias[i-1] - 2*inertias[i] + inertias[i+1]
                    second_derivatives.append((ks[i], d2))
                
                # El codo es donde la segunda derivada es máxima
                best_k = max(second_derivatives, key=lambda x: x[1])[0]
            else:
                best_k = ks[len(ks)//2]
        
        else:
            raise ValueError(f"Método '{method}' no soportado")
        
        print(f"\n✅ K óptimo según '{method}': {best_k}")
        return best_k
    
    def generate_report(self, metrics: EvaluationMetrics, 
                        cluster_info: dict = None) -> str:
        """
        Genera un reporte detallado de la evaluación.
        
        Args:
            metrics: Métricas calculadas
            cluster_info: Información adicional por cluster (opcional)
            
        Returns:
            Reporte en formato string
        """
        report = []
        report.append("=" * 70)
        report.append("         REPORTE DE EVALUACIÓN DEL CLUSTERING")
        report.append("=" * 70)
        report.append("")
        report.append(f"📊 RESUMEN GENERAL")
        report.append(f"   • Número de clusters: {metrics.n_clusters}")
        report.append(f"   • Total de muestras: {metrics.n_samples}")
        report.append(f"   • Promedio de muestras por cluster: {metrics.n_samples / metrics.n_clusters:.1f}")
        report.append("")
        report.append("📈 MÉTRICAS DE CALIDAD")
        report.append("-" * 70)
        report.append("")
        
        # Inercia
        report.append("1️⃣ INERCIA (Within-Cluster Sum of Squares)")
        report.append(f"   Valor: {metrics.inertia:.4f}")
        report.append("   Interpretación: Mide qué tan compactos son los clusters.")
        report.append("   → Menor valor = clusters más compactos = MEJOR")
        report.append("")
        
        # Silhouette
        report.append("2️⃣ COEFICIENTE DE SILUETA")
        report.append(f"   Valor: {metrics.silhouette_score:.4f}")
        
        if metrics.silhouette_score >= 0.71:
            quality = "EXCELENTE - Estructura muy fuerte"
        elif metrics.silhouette_score >= 0.51:
            quality = "BUENO - Estructura razonable"
        elif metrics.silhouette_score >= 0.26:
            quality = "REGULAR - Estructura débil"
        else:
            quality = "POBRE - Sin estructura clara"
        
        report.append(f"   Calidad: {quality}")
        report.append("   → Rango: -1 a 1. Mayor = MEJOR")
        report.append("")
        
        # Calinski-Harabasz
        report.append("3️⃣ ÍNDICE CALINSKI-HARABASZ")
        report.append(f"   Valor: {metrics.calinski_harabasz:.4f}")
        report.append("   Interpretación: Ratio entre dispersión inter e intra-cluster.")
        report.append("   → Mayor valor = clusters más separados = MEJOR")
        report.append("")
        
        # Davies-Bouldin
        report.append("4️⃣ ÍNDICE DAVIES-BOULDIN")
        report.append(f"   Valor: {metrics.davies_bouldin:.4f}")
        report.append("   Interpretación: Mide similaridad entre clusters.")
        report.append("   → Menor valor = clusters más distintos = MEJOR")
        report.append("")
        
        report.append("=" * 70)
        
        return "\n".join(report)


# ==============================================================================
#                         FUNCIONES DE UTILIDAD
# ==============================================================================

def quick_evaluate(X: np.ndarray, labels: np.ndarray, 
                   centroids: np.ndarray = None) -> Dict[str, float]:
    """
    Evaluación rápida que retorna un diccionario simple.
    
    Función de conveniencia para integración con API.
    
    Args:
        X: Datos
        labels: Etiquetas
        centroids: Centroides (opcional)
        
    Returns:
        Diccionario con las métricas
    """
    evaluator = ClusteringEvaluator()
    metrics = evaluator.evaluate(X, labels, centroids)
    return metrics.to_dict()


def compare_clusterings(X: np.ndarray, 
                        results: List[Tuple[str, np.ndarray, np.ndarray]]) -> str:
    """
    Compara múltiples resultados de clustering.
    
    Args:
        X: Datos originales
        results: Lista de (nombre, labels, centroids)
        
    Returns:
        Tabla comparativa en formato string
    """
    evaluator = ClusteringEvaluator()
    
    lines = []
    lines.append("=" * 80)
    lines.append("                    COMPARACIÓN DE ALGORITMOS")
    lines.append("=" * 80)
    lines.append(f"{'Algoritmo':<20} {'Inercia':>12} {'Silhouette':>12} {'CH':>12} {'DB':>12}")
    lines.append("-" * 80)
    
    for name, labels, centroids in results:
        metrics = evaluator.evaluate(X, labels, centroids)
        lines.append(f"{name:<20} {metrics.inertia:>12.2f} "
                    f"{metrics.silhouette_score:>12.4f} "
                    f"{metrics.calinski_harabasz:>12.2f} "
                    f"{metrics.davies_bouldin:>12.4f}")
    
    lines.append("=" * 80)
    lines.append("Mejor: Inercia↓ | Silhouette↑ | CH↑ | DB↓")
    
    return "\n".join(lines)


# ==============================================================================
#                           EJEMPLO DE USO
# ==============================================================================

if __name__ == "__main__":
    print("=" * 60)
    print("        DEMO DE MÉTRICAS DE EVALUACIÓN")
    print("=" * 60)
    
    # Generar datos de prueba
    np.random.seed(42)
    
    # 3 clusters bien separados
    cluster1 = np.random.randn(50, 2) + np.array([0, 0])
    cluster2 = np.random.randn(50, 2) + np.array([5, 5])
    cluster3 = np.random.randn(50, 2) + np.array([10, 0])
    
    data = np.vstack([cluster1, cluster2, cluster3])
    true_labels = np.array([0]*50 + [1]*50 + [2]*50)
    
    # Calcular centroides
    centroids = np.array([
        cluster1.mean(axis=0),
        cluster2.mean(axis=0),
        cluster3.mean(axis=0)
    ])
    
    # Evaluar
    evaluator = ClusteringEvaluator()
    metrics = evaluator.evaluate(data, true_labels, centroids)
    
    print(metrics.summary())
    print(evaluator.generate_report(metrics))
