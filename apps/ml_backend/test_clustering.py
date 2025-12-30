"""
================================================================================
                    SCRIPT DE PRUEBA - InsightCluster
================================================================================

Este script demuestra el funcionamiento completo del módulo de Machine Learning.
Ejecuta el pipeline completo: carga → preprocesamiento → clustering → evaluación

EJECUTAR:
    python test_clustering.py

AUTOR: Persona 2 - Machine Learning Engineer
FECHA: Diciembre 2025
================================================================================
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import random

# Importar módulos propios
from preprocessing import DataPreprocessor, DataLoader
from clustering import KMeans, DBSCAN, HierarchicalClustering, ClusteringFactory, ClusteringConfig
from evaluation import ClusteringEvaluator, quick_evaluate


def generate_sample_data(n_clients: int = 200) -> pd.DataFrame:
    """
    Genera datos de ejemplo que simulan clientes de una tienda.
    
    Crea 4 segmentos distintos:
    1. Clientes VIP: Alta frecuencia, alto gasto
    2. Clientes Regulares: Frecuencia media, gasto medio
    3. Clientes Nuevos: Baja frecuencia, gasto variable
    4. Clientes Inactivos: Muy baja frecuencia, última compra hace mucho
    
    Args:
        n_clients: Número de clientes a generar
        
    Returns:
        DataFrame con datos de clientes
    """
    np.random.seed(42)
    random.seed(42)
    
    # Distribución de clientes por segmento
    n_vip = n_clients // 4
    n_regular = n_clients // 4
    n_nuevo = n_clients // 4
    n_inactivo = n_clients - n_vip - n_regular - n_nuevo
    
    data = {
        'cliente_id': [],
        'frecuencia_compra': [],
        'monto_total_gastado': [],
        'monto_promedio_compra': [],
        'dias_desde_ultima_compra': [],
        'antiguedad_cliente_meses': [],
        'canal_principal': [],
        'numero_productos_distintos': [],
        'texto_reseña': []
    }
    
    canales = ['web', 'movil', 'tienda']
    
    reseñas_positivas = [
        "Excelente servicio y productos de muy buena calidad",
        "Me encantó la experiencia de compra totalmente recomendado",
        "Los productos llegaron rápido y en perfecto estado",
        "Muy satisfecho con mi compra volveré a comprar",
        "Atención al cliente excepcional y precios justos",
        "Productos de primera calidad superó mis expectativas"
    ]
    
    reseñas_neutras = [
        "El producto está bien cumple con lo esperado",
        "Servicio aceptable podría mejorar en tiempos de entrega",
        "Calidad normal nada extraordinario pero funciona",
        "Precio acorde al producto recibido"
    ]
    
    reseñas_negativas = [
        "El producto llegó dañado y el servicio fue malo",
        "No me gustó la calidad esperaba algo mejor",
        "Tardó demasiado en llegar muy decepcionado",
        "No recomiendo este producto mala experiencia"
    ]
    
    # Generar segmento VIP
    for i in range(n_vip):
        data['cliente_id'].append(f'VIP_{i:04d}')
        data['frecuencia_compra'].append(np.random.randint(30, 60))
        data['monto_total_gastado'].append(np.random.uniform(5000, 15000))
        data['monto_promedio_compra'].append(np.random.uniform(200, 500))
        data['dias_desde_ultima_compra'].append(np.random.randint(1, 15))
        data['antiguedad_cliente_meses'].append(np.random.randint(24, 60))
        data['canal_principal'].append(random.choice(canales))
        data['numero_productos_distintos'].append(np.random.randint(10, 25))
        data['texto_reseña'].append(random.choice(reseñas_positivas))
    
    # Generar segmento Regular
    for i in range(n_regular):
        data['cliente_id'].append(f'REG_{i:04d}')
        data['frecuencia_compra'].append(np.random.randint(10, 25))
        data['monto_total_gastado'].append(np.random.uniform(1000, 4000))
        data['monto_promedio_compra'].append(np.random.uniform(80, 180))
        data['dias_desde_ultima_compra'].append(np.random.randint(15, 45))
        data['antiguedad_cliente_meses'].append(np.random.randint(12, 36))
        data['canal_principal'].append(random.choice(canales))
        data['numero_productos_distintos'].append(np.random.randint(5, 15))
        data['texto_reseña'].append(random.choice(reseñas_positivas + reseñas_neutras))
    
    # Generar segmento Nuevo
    for i in range(n_nuevo):
        data['cliente_id'].append(f'NEW_{i:04d}')
        data['frecuencia_compra'].append(np.random.randint(1, 8))
        data['monto_total_gastado'].append(np.random.uniform(100, 800))
        data['monto_promedio_compra'].append(np.random.uniform(50, 150))
        data['dias_desde_ultima_compra'].append(np.random.randint(1, 30))
        data['antiguedad_cliente_meses'].append(np.random.randint(1, 6))
        data['canal_principal'].append(random.choice(canales))
        data['numero_productos_distintos'].append(np.random.randint(1, 5))
        data['texto_reseña'].append(random.choice(reseñas_neutras))
    
    # Generar segmento Inactivo
    for i in range(n_inactivo):
        data['cliente_id'].append(f'INA_{i:04d}')
        data['frecuencia_compra'].append(np.random.randint(1, 5))
        data['monto_total_gastado'].append(np.random.uniform(50, 500))
        data['monto_promedio_compra'].append(np.random.uniform(30, 100))
        data['dias_desde_ultima_compra'].append(np.random.randint(90, 365))
        data['antiguedad_cliente_meses'].append(np.random.randint(6, 24))
        data['canal_principal'].append(random.choice(canales))
        data['numero_productos_distintos'].append(np.random.randint(1, 3))
        data['texto_reseña'].append(random.choice(reseñas_negativas + reseñas_neutras))
    
    df = pd.DataFrame(data)
    
    # Mezclar los datos
    df = df.sample(frac=1, random_state=42).reset_index(drop=True)
    
    return df


def main():
    """
    Función principal que ejecuta el pipeline completo.
    """
    print("=" * 70)
    print("           INSIGHTCLUSTER - PRUEBA COMPLETA DEL SISTEMA")
    print("=" * 70)
    print(f"\n📅 Fecha: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # =========================================================================
    # PASO 1: Generar datos de ejemplo
    # =========================================================================
    print("\n" + "=" * 70)
    print("📊 PASO 1: Generación de datos de ejemplo")
    print("=" * 70)
    
    df = generate_sample_data(200)
    print(f"   ✅ Generados {len(df)} registros de clientes")
    print(f"   📋 Columnas: {list(df.columns)}")
    
    # Guardar CSV de ejemplo
    csv_path = "datos_ejemplo_clientes.csv"
    df.to_csv(csv_path, index=False)
    print(f"   💾 Guardado en: {csv_path}")
    
    # Vista previa
    print("\n   📋 Vista previa de los datos:")
    print(df.head(5).to_string(index=False))
    
    # =========================================================================
    # PASO 2: Preprocesamiento
    # =========================================================================
    print("\n" + "=" * 70)
    print("🔧 PASO 2: Preprocesamiento de datos")
    print("=" * 70)
    
    preprocessor = DataPreprocessor(normalization_method='standard')
    result = preprocessor.process(df, mode='clients')
    
    print("\n   📋 Log de preprocesamiento:")
    for log in result.preprocessing_log:
        print(f"      → {log}")
    
    print(f"\n   ✅ Datos procesados: {result.data_numeric.shape}")
    print(f"   📊 Características: {result.feature_names}")
    
    # =========================================================================
    # PASO 3: Encontrar K óptimo
    # =========================================================================
    print("\n" + "=" * 70)
    print("🔍 PASO 3: Búsqueda del número óptimo de clusters (K)")
    print("=" * 70)
    
    X = result.data_numeric
    evaluator = ClusteringEvaluator()
    
    print("\n   Evaluando K = 2 a 8...")
    print("\n   K    | Inercia    | Silhouette | Calinski-H | Davies-B")
    print("   " + "-" * 60)
    
    best_k = 2
    best_silhouette = -1
    
    for k in range(2, 9):
        kmeans = KMeans(n_clusters=k, random_state=42)
        clustering_result = kmeans.fit(X)
        metrics = evaluator.evaluate(X, clustering_result.labels, clustering_result.centroids)
        
        print(f"   {k}    | {metrics.inertia:10.2f} | {metrics.silhouette_score:10.4f} | "
              f"{metrics.calinski_harabasz:10.2f} | {metrics.davies_bouldin:8.4f}")
        
        if metrics.silhouette_score > best_silhouette:
            best_silhouette = metrics.silhouette_score
            best_k = k
    
    print(f"\n   ✅ K óptimo según Silhouette Score: {best_k}")
    
    # =========================================================================
    # PASO 4: Entrenar modelo final
    # =========================================================================
    print("\n" + "=" * 70)
    print(f"🚀 PASO 4: Entrenamiento del modelo (K-Means con K={best_k})")
    print("=" * 70)
    
    # Entrenar K-Means
    kmeans = KMeans(
        n_clusters=best_k,
        max_iterations=100,
        distance_metric='euclidean',
        random_state=42
    )
    
    clustering_result = kmeans.fit(X)
    
    # =========================================================================
    # PASO 5: Evaluación final
    # =========================================================================
    print("\n" + "=" * 70)
    print("📈 PASO 5: Evaluación del modelo")
    print("=" * 70)
    
    metrics = evaluator.evaluate(X, clustering_result.labels, clustering_result.centroids)
    print(metrics.summary())
    
    # =========================================================================
    # PASO 6: Análisis de clusters
    # =========================================================================
    print("\n" + "=" * 70)
    print("🔎 PASO 6: Análisis de segmentos descubiertos")
    print("=" * 70)
    
    # Agregar labels al DataFrame
    df_result = result.original_data.copy()
    df_result['cluster'] = clustering_result.labels
    
    for cluster_id in range(best_k):
        cluster_mask = df_result['cluster'] == cluster_id
        cluster_data = df_result[cluster_mask]
        
        print(f"\n   📊 CLUSTER {cluster_id}")
        print(f"   " + "-" * 50)
        print(f"   Tamaño: {len(cluster_data)} clientes ({len(cluster_data)/len(df_result)*100:.1f}%)")
        
        # Características promedio
        print(f"\n   Características promedio:")
        for col in result.feature_names:
            if col in df_result.columns:
                mean_val = cluster_data[col].mean()
                print(f"      • {col}: {mean_val:.2f}")
        
        # Determinar perfil
        freq = cluster_data['frecuencia_compra'].mean()
        monto = cluster_data['monto_total_gastado'].mean()
        dias = cluster_data['dias_desde_ultima_compra'].mean()
        
        if freq > 25 and monto > 4000 and dias < 20:
            perfil = "🌟 CLIENTE VIP - Alto valor, muy activo"
        elif freq > 10 and monto > 1000 and dias < 50:
            perfil = "👤 CLIENTE REGULAR - Valor medio, activo"
        elif dias > 60:
            perfil = "⚠️ CLIENTE EN RIESGO - Inactivo, requiere reactivación"
        else:
            perfil = "🆕 CLIENTE NUEVO - Potencial de crecimiento"
        
        print(f"\n   Perfil sugerido: {perfil}")
    
    # =========================================================================
    # PASO 7: Comparación de algoritmos
    # =========================================================================
    print("\n" + "=" * 70)
    print("⚖️ PASO 7: Comparación de algoritmos de clustering")
    print("=" * 70)
    
    # DBSCAN
    print("\n   Probando DBSCAN...")
    dbscan = DBSCAN(eps=1.5, min_samples=5)
    dbscan_result = dbscan.fit(X)
    dbscan_metrics = evaluator.evaluate(X, dbscan_result.labels, None)
    
    # Jerárquico
    print("\n   Probando Clustering Jerárquico...")
    hierarchical = HierarchicalClustering(n_clusters=best_k)
    hier_result = hierarchical.fit(X)
    hier_metrics = evaluator.evaluate(X, hier_result.labels, hier_result.centroids)
    
    print("\n   Comparación de resultados:")
    print("   " + "-" * 60)
    print(f"   {'Algoritmo':<20} {'Silhouette':>12} {'Calinski-H':>12} {'Davies-B':>12}")
    print("   " + "-" * 60)
    print(f"   {'K-Means':<20} {metrics.silhouette_score:>12.4f} {metrics.calinski_harabasz:>12.2f} {metrics.davies_bouldin:>12.4f}")
    print(f"   {'DBSCAN':<20} {dbscan_metrics.silhouette_score:>12.4f} {dbscan_metrics.calinski_harabasz:>12.2f} {dbscan_metrics.davies_bouldin:>12.4f}")
    print(f"   {'Jerárquico':<20} {hier_metrics.silhouette_score:>12.4f} {hier_metrics.calinski_harabasz:>12.2f} {hier_metrics.davies_bouldin:>12.4f}")
    
    # =========================================================================
    # PASO 8: Guardar resultados
    # =========================================================================
    print("\n" + "=" * 70)
    print("💾 PASO 8: Guardando resultados")
    print("=" * 70)
    
    # Guardar DataFrame con clusters
    output_path = "resultados_clustering.csv"
    df_result.to_csv(output_path, index=False)
    print(f"   ✅ Datos con clusters guardados en: {output_path}")
    
    # Resumen de métricas
    resumen = {
        "algoritmo": "K-Means",
        "n_clusters": best_k,
        "metricas": metrics.to_dict(),
        "fecha": datetime.now().isoformat()
    }
    
    import json
    with open("resumen_metricas.json", "w") as f:
        json.dump(resumen, f, indent=2)
    print(f"   ✅ Métricas guardadas en: resumen_metricas.json")
    
    # =========================================================================
    # RESUMEN FINAL
    # =========================================================================
    print("\n" + "=" * 70)
    print("✅ PRUEBA COMPLETADA EXITOSAMENTE")
    print("=" * 70)
    print(f"""
   📊 Resultados finales:
      • Algoritmo: K-Means
      • Clusters: {best_k}
      • Silhouette Score: {metrics.silhouette_score:.4f}
      • Calinski-Harabasz: {metrics.calinski_harabasz:.2f}
      • Davies-Bouldin: {metrics.davies_bouldin:.4f}
   
   📁 Archivos generados:
      • datos_ejemplo_clientes.csv (datos de entrada)
      • resultados_clustering.csv (datos + clusters)
      • resumen_metricas.json (métricas de evaluación)
    """)


if __name__ == "__main__":
    main()
