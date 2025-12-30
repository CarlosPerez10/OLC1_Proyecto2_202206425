"""
================================================================================
                        MÓDULO DE CLUSTERING - InsightCluster
================================================================================

Este módulo implementa los algoritmos de clustering para la segmentación de
clientes y agrupamiento de reseñas.

ALGORITMOS IMPLEMENTADOS:
    1. K-Means: Algoritmo principal (obligatorio)
    2. DBSCAN: Algoritmo alternativo basado en densidad
    3. Hierarchical (Aglomerativo): Algoritmo jerárquico opcional

AUTOR: Persona 2 - Machine Learning Engineer
FECHA: Diciembre 2025
================================================================================
"""

import numpy as np
from typing import Dict, List, Tuple, Optional, Any
from dataclasses import dataclass
from enum import Enum
import json
import os


# ==============================================================================
#                           TIPOS Y CONFIGURACIONES
# ==============================================================================

class DistanceMetric(Enum):
    """
    Métricas de distancia soportadas para calcular similitud entre puntos.
    
    - EUCLIDEAN: Distancia en línea recta (por defecto para K-Means)
    - MANHATTAN: Suma de diferencias absolutas
    - COSINE: Similitud del coseno (ideal para texto vectorizado)
    """
    EUCLIDEAN = "euclidean"
    MANHATTAN = "manhattan"
    COSINE = "cosine"


@dataclass
class ClusteringConfig:
    """
    Configuración para los algoritmos de clustering.
    
    Atributos:
        n_clusters (int): Número de clusters/grupos a formar (K-Means, Hierarchical)
        max_iterations (int): Número máximo de iteraciones para convergencia
        tolerance (float): Umbral de convergencia (cambio mínimo en centroides)
        distance_metric (str): Métrica de distancia a usar
        random_state (int): Semilla para reproducibilidad
        
        # Parámetros específicos de DBSCAN
        eps (float): Radio máximo de vecindad
        min_samples (int): Mínimo de puntos para formar un cluster
    """
    n_clusters: int = 3
    max_iterations: int = 100
    tolerance: float = 1e-4
    distance_metric: str = "euclidean"
    random_state: int = 42
    
    # Parámetros DBSCAN
    eps: float = 0.5
    min_samples: int = 5


@dataclass
class ClusteringResult:
    """
    Resultado del proceso de clustering.
    
    Atributos:
        labels: Etiquetas de cluster asignadas a cada punto
        centroids: Centros de cada cluster (solo K-Means)
        n_clusters: Número de clusters encontrados
        n_iterations: Iteraciones realizadas hasta convergencia
        inertia: Suma de distancias cuadradas al centroide más cercano
        algorithm: Nombre del algoritmo utilizado
        config: Configuración usada
    """
    labels: np.ndarray
    centroids: Optional[np.ndarray]
    n_clusters: int
    n_iterations: int
    inertia: float
    algorithm: str
    config: dict


# ==============================================================================
#                           FUNCIONES DE DISTANCIA
# ==============================================================================

class DistanceCalculator:
    """
    Calculadora de distancias entre puntos/vectores.
    
    Esta clase implementa diferentes métricas de distancia que se usan
    para medir la similitud entre puntos de datos.
    """
    
    @staticmethod
    def euclidean(point1: np.ndarray, point2: np.ndarray) -> float:
        """
        Calcula la distancia Euclidiana (L2) entre dos puntos.
        
        Fórmula: d = sqrt(Σ(xi - yi)²)
        
        Es la distancia "en línea recta" entre dos puntos.
        Útil cuando las características tienen escalas similares.
        
        Args:
            point1: Vector de características del punto 1
            point2: Vector de características del punto 2
            
        Returns:
            Distancia Euclidiana entre los puntos
            
        Ejemplo:
            >>> DistanceCalculator.euclidean(np.array([0,0]), np.array([3,4]))
            5.0
        """
        return np.sqrt(np.sum((point1 - point2) ** 2))
    
    @staticmethod
    def manhattan(point1: np.ndarray, point2: np.ndarray) -> float:
        """
        Calcula la distancia Manhattan (L1) entre dos puntos.
        
        Fórmula: d = Σ|xi - yi|
        
        Es la distancia "en cuadrícula" (como calles de Manhattan).
        Útil cuando hay outliers o diferente importancia de características.
        
        Args:
            point1: Vector de características del punto 1
            point2: Vector de características del punto 2
            
        Returns:
            Distancia Manhattan entre los puntos
            
        Ejemplo:
            >>> DistanceCalculator.manhattan(np.array([0,0]), np.array([3,4]))
            7.0
        """
        return np.sum(np.abs(point1 - point2))
    
    @staticmethod
    def cosine(point1: np.ndarray, point2: np.ndarray) -> float:
        """
        Calcula la distancia del coseno entre dos vectores.
        
        Fórmula: d = 1 - (A·B) / (||A|| * ||B||)
        
        Mide el ángulo entre vectores (0 = idénticos, 1 = perpendiculares).
        Ideal para texto vectorizado (TF-IDF, embeddings).
        
        Args:
            point1: Vector de características del punto 1
            point2: Vector de características del punto 2
            
        Returns:
            Distancia del coseno entre los puntos (0-1)
            
        Ejemplo:
            >>> DistanceCalculator.cosine(np.array([1,0]), np.array([0,1]))
            1.0  # Perpendiculares
        """
        norm1 = np.linalg.norm(point1)
        norm2 = np.linalg.norm(point2)
        
        if norm1 == 0 or norm2 == 0:
            return 1.0  # Máxima distancia si algún vector es cero
            
        similarity = np.dot(point1, point2) / (norm1 * norm2)
        return 1 - similarity
    
    @classmethod
    def get_distance_function(cls, metric: str):
        """
        Obtiene la función de distancia según el nombre de la métrica.
        
        Args:
            metric: Nombre de la métrica ("euclidean", "manhattan", "cosine")
            
        Returns:
            Función de distancia correspondiente
            
        Raises:
            ValueError: Si la métrica no es soportada
        """
        metrics = {
            "euclidean": cls.euclidean,
            "manhattan": cls.manhattan,
            "cosine": cls.cosine
        }
        
        if metric not in metrics:
            raise ValueError(f"Métrica '{metric}' no soportada. "
                           f"Use: {list(metrics.keys())}")
        
        return metrics[metric]


# ==============================================================================
#                           ALGORITMO K-MEANS
# ==============================================================================

class KMeans:
    """
    Implementación del algoritmo K-Means para clustering.
    
    ¿QUÉ ES K-MEANS?
    ================
    K-Means es un algoritmo de clustering que divide los datos en K grupos
    (clusters) basándose en la similitud de las características.
    
    CÓMO FUNCIONA:
    ==============
    1. INICIALIZACIÓN: Se eligen K puntos iniciales como centroides
       (usamos K-Means++ para mejor selección inicial)
    
    2. ASIGNACIÓN: Cada punto se asigna al cluster cuyo centroide
       está más cerca
    
    3. ACTUALIZACIÓN: Se recalculan los centroides como el promedio
       de todos los puntos en cada cluster
    
    4. ITERACIÓN: Se repiten pasos 2-3 hasta que los centroides
       no cambien significativamente (convergencia)
    
    PARÁMETROS IMPORTANTES:
    =======================
    - n_clusters (K): Número de grupos a formar
    - max_iterations: Límite de iteraciones
    - tolerance: Qué tan pequeño debe ser el cambio para parar
    
    CUÁNDO USAR K-MEANS:
    ====================
    ✓ Clusters esféricos y bien separados
    ✓ Se conoce aproximadamente el número de grupos
    ✓ Datos numéricos con escalas similares
    
    CUÁNDO NO USAR:
    ===============
    ✗ Clusters con formas irregulares
    ✗ Muchos outliers
    ✗ No se sabe cuántos clusters hay
    
    Ejemplo de uso:
        >>> kmeans = KMeans(n_clusters=3, max_iterations=100)
        >>> result = kmeans.fit(data)
        >>> print(f"Clusters: {result.labels}")
    """
    
    def __init__(self, 
                 n_clusters: int = 3, 
                 max_iterations: int = 100,
                 tolerance: float = 1e-4,
                 distance_metric: str = "euclidean",
                 random_state: int = 42):
        """
        Inicializa el modelo K-Means.
        
        Args:
            n_clusters: Número de clusters a formar (K)
            max_iterations: Máximo de iteraciones antes de parar
            tolerance: Cambio mínimo en centroides para considerar convergencia
            distance_metric: Métrica de distancia a usar
            random_state: Semilla para reproducibilidad
        """
        self.n_clusters = n_clusters
        self.max_iterations = max_iterations
        self.tolerance = tolerance
        self.distance_metric = distance_metric
        self.random_state = random_state
        
        # Resultados después de entrenar
        self.centroids_: Optional[np.ndarray] = None
        self.labels_: Optional[np.ndarray] = None
        self.inertia_: float = 0.0
        self.n_iterations_: int = 0
        
        # Función de distancia
        self._distance_func = DistanceCalculator.get_distance_function(distance_metric)
        
        # Configurar semilla aleatoria
        np.random.seed(random_state)
    
    def _initialize_centroids_plus_plus(self, X: np.ndarray) -> np.ndarray:
        """
        Inicializa centroides usando K-Means++.
        
        K-MEANS++ EXPLICADO:
        ====================
        En lugar de elegir centroides al azar, K-Means++ los selecciona
        de forma que estén lo más separados posible:
        
        1. Elige el primer centroide al azar
        2. Para cada punto, calcula distancia al centroide más cercano
        3. Elige el siguiente centroide con probabilidad proporcional
           al cuadrado de la distancia (puntos lejanos más probables)
        4. Repite hasta tener K centroides
        
        VENTAJA: Converge más rápido y da mejores resultados.
        
        Args:
            X: Datos de entrada (n_samples x n_features)
            
        Returns:
            Array con K centroides iniciales
        """
        n_samples, n_features = X.shape
        centroids = np.zeros((self.n_clusters, n_features))
        
        # Paso 1: Primer centroide aleatorio
        first_idx = np.random.randint(n_samples)
        centroids[0] = X[first_idx]
        
        # Paso 2-4: Seleccionar resto de centroides
        for k in range(1, self.n_clusters):
            # Calcular distancia de cada punto al centroide más cercano
            distances = np.zeros(n_samples)
            for i in range(n_samples):
                min_dist = float('inf')
                for j in range(k):
                    dist = self._distance_func(X[i], centroids[j])
                    min_dist = min(min_dist, dist)
                distances[i] = min_dist ** 2  # Cuadrado de la distancia
            
            # Normalizar para obtener probabilidades
            probabilities = distances / distances.sum()
            
            # Seleccionar siguiente centroide con probabilidad ponderada
            next_idx = np.random.choice(n_samples, p=probabilities)
            centroids[k] = X[next_idx]
        
        return centroids
    
    def _assign_clusters(self, X: np.ndarray) -> np.ndarray:
        """
        Asigna cada punto al cluster más cercano.
        
        Para cada punto de datos:
        1. Calcula la distancia a cada centroide
        2. Asigna el punto al cluster del centroide más cercano
        
        Args:
            X: Datos de entrada
            
        Returns:
            Array con la etiqueta de cluster para cada punto
        """
        n_samples = X.shape[0]
        labels = np.zeros(n_samples, dtype=int)
        
        for i in range(n_samples):
            min_distance = float('inf')
            closest_cluster = 0
            
            for k in range(self.n_clusters):
                distance = self._distance_func(X[i], self.centroids_[k])
                if distance < min_distance:
                    min_distance = distance
                    closest_cluster = k
            
            labels[i] = closest_cluster
        
        return labels
    
    def _update_centroids(self, X: np.ndarray, labels: np.ndarray) -> np.ndarray:
        """
        Actualiza los centroides como el promedio de puntos en cada cluster.
        
        Para cada cluster:
        1. Toma todos los puntos asignados a ese cluster
        2. Calcula el promedio (media) de sus características
        3. Ese promedio es el nuevo centroide
        
        Args:
            X: Datos de entrada
            labels: Etiquetas de cluster actuales
            
        Returns:
            Nuevos centroides
        """
        n_features = X.shape[1]
        new_centroids = np.zeros((self.n_clusters, n_features))
        
        for k in range(self.n_clusters):
            # Obtener todos los puntos del cluster k
            cluster_points = X[labels == k]
            
            if len(cluster_points) > 0:
                # Nuevo centroide = promedio de puntos
                new_centroids[k] = cluster_points.mean(axis=0)
            else:
                # Cluster vacío: mantener centroide anterior
                new_centroids[k] = self.centroids_[k]
        
        return new_centroids
    
    def _calculate_inertia(self, X: np.ndarray, labels: np.ndarray) -> float:
        """
        Calcula la inercia (suma de distancias cuadradas dentro del cluster).
        
        INERCIA EXPLICADA:
        ==================
        La inercia mide qué tan compactos son los clusters.
        Es la suma de las distancias al cuadrado de cada punto
        a su centroide asignado.
        
        Inercia = Σ ||xi - μc(xi)||²
        
        - Inercia BAJA = clusters compactos (bueno)
        - Inercia ALTA = clusters dispersos (malo)
        
        Args:
            X: Datos de entrada
            labels: Etiquetas de cluster
            
        Returns:
            Valor de inercia
        """
        inertia = 0.0
        
        for i in range(len(X)):
            cluster_id = labels[i]
            distance = self._distance_func(X[i], self.centroids_[cluster_id])
            inertia += distance ** 2
        
        return inertia
    
    def _check_convergence(self, old_centroids: np.ndarray, 
                          new_centroids: np.ndarray) -> bool:
        """
        Verifica si el algoritmo ha convergido.
        
        Convergencia = los centroides ya no se mueven significativamente.
        
        Args:
            old_centroids: Centroides anteriores
            new_centroids: Centroides nuevos
            
        Returns:
            True si convergió, False si debe continuar
        """
        # Calcular el cambio máximo en cualquier centroide
        max_change = 0.0
        for k in range(self.n_clusters):
            change = self._distance_func(old_centroids[k], new_centroids[k])
            max_change = max(max_change, change)
        
        return max_change < self.tolerance
    
    def fit(self, X: np.ndarray) -> ClusteringResult:
        """
        Entrena el modelo K-Means con los datos proporcionados.
        
        PROCESO DE ENTRENAMIENTO:
        =========================
        1. Inicializar centroides (K-Means++)
        2. Repetir hasta convergencia o máximo de iteraciones:
           a. Asignar cada punto al cluster más cercano
           b. Actualizar centroides como promedio de puntos
           c. Verificar convergencia
        3. Calcular inercia final
        
        Args:
            X: Matriz de datos (n_samples x n_features)
               Cada fila es un cliente/reseña
               Cada columna es una característica
               
        Returns:
            ClusteringResult con todos los resultados
            
        Ejemplo:
            >>> data = np.array([[1,2], [1,3], [5,6], [5,7]])
            >>> kmeans = KMeans(n_clusters=2)
            >>> result = kmeans.fit(data)
            >>> print(result.labels)  # [0, 0, 1, 1]
        """
        X = np.array(X, dtype=float)
        n_samples = X.shape[0]
        
        print(f"🚀 Iniciando K-Means con K={self.n_clusters}")
        print(f"   📊 Datos: {n_samples} muestras, {X.shape[1]} características")
        print(f"   📏 Métrica: {self.distance_metric}")
        
        # Paso 1: Inicializar centroides con K-Means++
        self.centroids_ = self._initialize_centroids_plus_plus(X)
        print(f"   ✅ Centroides inicializados (K-Means++)")
        
        # Paso 2: Iterar hasta convergencia
        for iteration in range(self.max_iterations):
            # 2a. Asignar clusters
            self.labels_ = self._assign_clusters(X)
            
            # 2b. Guardar centroides actuales
            old_centroids = self.centroids_.copy()
            
            # 2c. Actualizar centroides
            self.centroids_ = self._update_centroids(X, self.labels_)
            
            # 2d. Verificar convergencia
            if self._check_convergence(old_centroids, self.centroids_):
                self.n_iterations_ = iteration + 1
                print(f"   ✅ Convergencia alcanzada en iteración {self.n_iterations_}")
                break
        else:
            self.n_iterations_ = self.max_iterations
            print(f"   ⚠️ Máximo de iteraciones alcanzado ({self.max_iterations})")
        
        # Paso 3: Calcular inercia final
        self.inertia_ = self._calculate_inertia(X, self.labels_)
        print(f"   📈 Inercia final: {self.inertia_:.4f}")
        
        # Contar puntos por cluster
        unique, counts = np.unique(self.labels_, return_counts=True)
        print(f"   📊 Distribución de clusters: {dict(zip(unique, counts))}")
        
        return ClusteringResult(
            labels=self.labels_,
            centroids=self.centroids_,
            n_clusters=self.n_clusters,
            n_iterations=self.n_iterations_,
            inertia=self.inertia_,
            algorithm="K-Means",
            config={
                "n_clusters": self.n_clusters,
                "max_iterations": self.max_iterations,
                "tolerance": self.tolerance,
                "distance_metric": self.distance_metric,
                "random_state": self.random_state
            }
        )
    
    def predict(self, X: np.ndarray) -> np.ndarray:
        """
        Predice el cluster para nuevos datos.
        
        Usa los centroides ya entrenados para asignar clusters
        a nuevos puntos de datos.
        
        Args:
            X: Nuevos datos a clasificar
            
        Returns:
            Etiquetas de cluster para cada punto
            
        Raises:
            ValueError: Si el modelo no ha sido entrenado
        """
        if self.centroids_ is None:
            raise ValueError("El modelo no ha sido entrenado. Ejecute fit() primero.")
        
        return self._assign_clusters(np.array(X, dtype=float))


# ==============================================================================
#                           ALGORITMO DBSCAN
# ==============================================================================

class DBSCAN:
    """
    Implementación del algoritmo DBSCAN para clustering basado en densidad.
    
    ¿QUÉ ES DBSCAN?
    ===============
    DBSCAN (Density-Based Spatial Clustering of Applications with Noise)
    agrupa puntos que están densamente empaquetados y marca como ruido
    los puntos en regiones de baja densidad.
    
    CONCEPTOS CLAVE:
    ================
    - PUNTO CORE: Tiene al menos min_samples vecinos dentro de distancia eps
    - PUNTO BORDE: Está cerca de un punto core pero no es core
    - RUIDO (OUTLIER): No está cerca de ningún punto core
    
    CÓMO FUNCIONA:
    ==============
    1. Para cada punto, encuentra sus vecinos (dentro de radio eps)
    2. Si tiene >= min_samples vecinos, es un punto core
    3. Los puntos core conectados forman un cluster
    4. Los puntos borde se asignan a clusters cercanos
    5. Los puntos sin cluster son ruido (etiqueta -1)
    
    PARÁMETROS IMPORTANTES:
    =======================
    - eps (ε): Radio de vecindad
    - min_samples: Mínimo de vecinos para ser punto core
    
    CUÁNDO USAR DBSCAN:
    ===================
    ✓ Clusters de forma irregular
    ✓ Datos con ruido/outliers
    ✓ No se conoce el número de clusters
    
    CUÁNDO NO USAR:
    ===============
    ✗ Densidades muy variables entre clusters
    ✗ Datos de muy alta dimensión
    
    Ejemplo:
        >>> dbscan = DBSCAN(eps=0.5, min_samples=5)
        >>> result = dbscan.fit(data)
    """
    
    def __init__(self,
                 eps: float = 0.5,
                 min_samples: int = 5,
                 distance_metric: str = "euclidean"):
        """
        Inicializa el modelo DBSCAN.
        
        Args:
            eps: Radio máximo de vecindad (ε)
            min_samples: Mínimo de puntos para formar cluster
            distance_metric: Métrica de distancia a usar
        """
        self.eps = eps
        self.min_samples = min_samples
        self.distance_metric = distance_metric
        
        # Resultados
        self.labels_: Optional[np.ndarray] = None
        self.n_clusters_: int = 0
        
        # Función de distancia
        self._distance_func = DistanceCalculator.get_distance_function(distance_metric)
    
    def _get_neighbors(self, X: np.ndarray, point_idx: int) -> List[int]:
        """
        Encuentra todos los vecinos de un punto dentro del radio eps.
        
        Args:
            X: Datos de entrada
            point_idx: Índice del punto central
            
        Returns:
            Lista de índices de puntos vecinos
        """
        neighbors = []
        
        for i in range(len(X)):
            if self._distance_func(X[point_idx], X[i]) <= self.eps:
                neighbors.append(i)
        
        return neighbors
    
    def _expand_cluster(self, X: np.ndarray, labels: np.ndarray,
                       point_idx: int, neighbors: List[int], 
                       cluster_id: int) -> None:
        """
        Expande un cluster desde un punto core.
        
        Proceso:
        1. Asigna el punto actual al cluster
        2. Para cada vecino:
           - Si es ruido, lo agrega al cluster (punto borde)
           - Si no está asignado, lo agrega y busca sus vecinos
           - Si tiene suficientes vecinos, expande recursivamente
        
        Args:
            X: Datos de entrada
            labels: Array de etiquetas (se modifica in-place)
            point_idx: Índice del punto core
            neighbors: Lista de vecinos del punto
            cluster_id: ID del cluster actual
        """
        labels[point_idx] = cluster_id
        
        i = 0
        while i < len(neighbors):
            neighbor_idx = neighbors[i]
            
            if labels[neighbor_idx] == -1:
                # Era ruido, ahora es punto borde
                labels[neighbor_idx] = cluster_id
            
            elif labels[neighbor_idx] == 0:
                # No visitado, agregar al cluster
                labels[neighbor_idx] = cluster_id
                
                # Encontrar vecinos del vecino
                neighbor_neighbors = self._get_neighbors(X, neighbor_idx)
                
                if len(neighbor_neighbors) >= self.min_samples:
                    # Es punto core, expandir
                    neighbors.extend(neighbor_neighbors)
            
            i += 1
    
    def fit(self, X: np.ndarray) -> ClusteringResult:
        """
        Ejecuta el algoritmo DBSCAN sobre los datos.
        
        PROCESO:
        ========
        1. Inicializar todas las etiquetas como 0 (no visitado)
        2. Para cada punto no visitado:
           a. Encontrar sus vecinos
           b. Si tiene suficientes vecinos (es core):
              - Crear nuevo cluster
              - Expandir el cluster
           c. Si no, marcarlo como ruido (-1)
        3. Los puntos ruido pueden reasignarse como borde más tarde
        
        Args:
            X: Matriz de datos
            
        Returns:
            ClusteringResult con los resultados
        """
        X = np.array(X, dtype=float)
        n_samples = X.shape[0]
        
        print(f"🚀 Iniciando DBSCAN")
        print(f"   📊 Datos: {n_samples} muestras")
        print(f"   📐 eps={self.eps}, min_samples={self.min_samples}")
        
        # 0 = no visitado, -1 = ruido, >0 = cluster ID
        self.labels_ = np.zeros(n_samples, dtype=int)
        cluster_id = 0
        
        for point_idx in range(n_samples):
            if self.labels_[point_idx] != 0:
                continue  # Ya procesado
            
            # Encontrar vecinos
            neighbors = self._get_neighbors(X, point_idx)
            
            if len(neighbors) < self.min_samples:
                # Marcar como ruido (puede cambiar a borde después)
                self.labels_[point_idx] = -1
            else:
                # Es punto core, crear nuevo cluster
                cluster_id += 1
                self._expand_cluster(X, self.labels_, point_idx, 
                                    neighbors, cluster_id)
        
        self.n_clusters_ = cluster_id
        
        # Estadísticas
        noise_count = np.sum(self.labels_ == -1)
        print(f"   ✅ Clusters encontrados: {self.n_clusters_}")
        print(f"   🔊 Puntos de ruido: {noise_count}")
        
        # Distribución por cluster
        for c in range(1, self.n_clusters_ + 1):
            count = np.sum(self.labels_ == c)
            print(f"   📊 Cluster {c}: {count} puntos")
        
        return ClusteringResult(
            labels=self.labels_,
            centroids=None,  # DBSCAN no tiene centroides
            n_clusters=self.n_clusters_,
            n_iterations=1,  # Una pasada
            inertia=0.0,  # No aplica para DBSCAN
            algorithm="DBSCAN",
            config={
                "eps": self.eps,
                "min_samples": self.min_samples,
                "distance_metric": self.distance_metric
            }
        )


# ==============================================================================
#                    CLUSTERING JERÁRQUICO (AGLOMERATIVO)
# ==============================================================================

class HierarchicalClustering:
    """
    Implementación del algoritmo de Clustering Jerárquico Aglomerativo.
    
    ¿QUÉ ES?
    ========
    Construye una jerarquía de clusters de abajo hacia arriba:
    - Empieza con cada punto como su propio cluster
    - Iterativamente fusiona los clusters más cercanos
    - Continúa hasta tener K clusters (o uno solo)
    
    MÉTODOS DE ENLACE (LINKAGE):
    ============================
    - SINGLE: Distancia mínima entre puntos de clusters
    - COMPLETE: Distancia máxima entre puntos de clusters
    - AVERAGE: Promedio de todas las distancias
    - WARD: Minimiza la varianza total (recomendado)
    
    Ejemplo:
        >>> hc = HierarchicalClustering(n_clusters=3, linkage="ward")
        >>> result = hc.fit(data)
    """
    
    def __init__(self,
                 n_clusters: int = 3,
                 linkage: str = "average",
                 distance_metric: str = "euclidean"):
        """
        Inicializa el modelo.
        
        Args:
            n_clusters: Número de clusters final
            linkage: Método de enlace ("single", "complete", "average")
            distance_metric: Métrica de distancia
        """
        self.n_clusters = n_clusters
        self.linkage = linkage
        self.distance_metric = distance_metric
        
        self.labels_: Optional[np.ndarray] = None
        self._distance_func = DistanceCalculator.get_distance_function(distance_metric)
    
    def _cluster_distance(self, cluster1: List[int], cluster2: List[int],
                         X: np.ndarray) -> float:
        """
        Calcula la distancia entre dos clusters según el método de enlace.
        """
        distances = []
        
        for i in cluster1:
            for j in cluster2:
                distances.append(self._distance_func(X[i], X[j]))
        
        if self.linkage == "single":
            return min(distances)
        elif self.linkage == "complete":
            return max(distances)
        else:  # average
            return sum(distances) / len(distances)
    
    def fit(self, X: np.ndarray) -> ClusteringResult:
        """
        Ejecuta el clustering jerárquico.
        """
        X = np.array(X, dtype=float)
        n_samples = X.shape[0]
        
        print(f"🚀 Iniciando Clustering Jerárquico")
        print(f"   📊 Datos: {n_samples} muestras")
        print(f"   🔗 Linkage: {self.linkage}")
        
        # Inicializar: cada punto es su propio cluster
        clusters = [[i] for i in range(n_samples)]
        
        # Fusionar hasta tener n_clusters
        while len(clusters) > self.n_clusters:
            # Encontrar los dos clusters más cercanos
            min_distance = float('inf')
            merge_i, merge_j = 0, 1
            
            for i in range(len(clusters)):
                for j in range(i + 1, len(clusters)):
                    dist = self._cluster_distance(clusters[i], clusters[j], X)
                    if dist < min_distance:
                        min_distance = dist
                        merge_i, merge_j = i, j
            
            # Fusionar clusters
            clusters[merge_i].extend(clusters[merge_j])
            clusters.pop(merge_j)
        
        # Crear etiquetas
        self.labels_ = np.zeros(n_samples, dtype=int)
        for cluster_id, cluster_points in enumerate(clusters):
            for point_idx in cluster_points:
                self.labels_[point_idx] = cluster_id
        
        print(f"   ✅ Clustering completado")
        
        # Calcular centroides
        centroids = np.zeros((self.n_clusters, X.shape[1]))
        for k in range(self.n_clusters):
            cluster_points = X[self.labels_ == k]
            if len(cluster_points) > 0:
                centroids[k] = cluster_points.mean(axis=0)
        
        return ClusteringResult(
            labels=self.labels_,
            centroids=centroids,
            n_clusters=self.n_clusters,
            n_iterations=n_samples - self.n_clusters,
            inertia=0.0,
            algorithm="Hierarchical",
            config={
                "n_clusters": self.n_clusters,
                "linkage": self.linkage,
                "distance_metric": self.distance_metric
            }
        )


# ==============================================================================
#                           FÁBRICA DE ALGORITMOS
# ==============================================================================

class ClusteringFactory:
    """
    Fábrica para crear instancias de algoritmos de clustering.
    
    Esta clase facilita la creación de modelos según la configuración
    del usuario desde el frontend.
    
    Ejemplo:
        >>> config = ClusteringConfig(n_clusters=5)
        >>> model = ClusteringFactory.create("kmeans", config)
        >>> result = model.fit(data)
    """
    
    @staticmethod
    def create(algorithm: str, config: ClusteringConfig):
        """
        Crea una instancia del algoritmo especificado.
        
        Args:
            algorithm: Nombre del algoritmo ("kmeans", "dbscan", "hierarchical")
            config: Configuración con parámetros
            
        Returns:
            Instancia del modelo de clustering
            
        Raises:
            ValueError: Si el algoritmo no es soportado
        """
        algorithm = algorithm.lower()
        
        if algorithm == "kmeans" or algorithm == "k-means":
            return KMeans(
                n_clusters=config.n_clusters,
                max_iterations=config.max_iterations,
                tolerance=config.tolerance,
                distance_metric=config.distance_metric,
                random_state=config.random_state
            )
        
        elif algorithm == "dbscan":
            return DBSCAN(
                eps=config.eps,
                min_samples=config.min_samples,
                distance_metric=config.distance_metric
            )
        
        elif algorithm == "hierarchical" or algorithm == "aglomerativo":
            return HierarchicalClustering(
                n_clusters=config.n_clusters,
                distance_metric=config.distance_metric
            )
        
        else:
            raise ValueError(f"Algoritmo '{algorithm}' no soportado. "
                           f"Use: kmeans, dbscan, hierarchical")
    
    @staticmethod
    def available_algorithms() -> List[str]:
        """Retorna lista de algoritmos disponibles."""
        return ["kmeans", "dbscan", "hierarchical"]


# ==============================================================================
#                           PERSISTENCIA DE MODELOS
# ==============================================================================

def save_clustering_result(result: ClusteringResult, filepath: str) -> None:
    """
    Guarda los resultados del clustering en un archivo JSON.
    
    Args:
        result: Resultado del clustering
        filepath: Ruta del archivo de salida
    """
    data = {
        "labels": result.labels.tolist(),
        "centroids": result.centroids.tolist() if result.centroids is not None else None,
        "n_clusters": result.n_clusters,
        "n_iterations": result.n_iterations,
        "inertia": result.inertia,
        "algorithm": result.algorithm,
        "config": result.config
    }
    
    os.makedirs(os.path.dirname(filepath) if os.path.dirname(filepath) else ".", exist_ok=True)
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    
    print(f"💾 Resultados guardados en: {filepath}")


def load_clustering_result(filepath: str) -> ClusteringResult:
    """
    Carga resultados de clustering desde un archivo JSON.
    
    Args:
        filepath: Ruta del archivo
        
    Returns:
        ClusteringResult con los datos cargados
    """
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    return ClusteringResult(
        labels=np.array(data["labels"]),
        centroids=np.array(data["centroids"]) if data["centroids"] else None,
        n_clusters=data["n_clusters"],
        n_iterations=data["n_iterations"],
        inertia=data["inertia"],
        algorithm=data["algorithm"],
        config=data["config"]
    )


# ==============================================================================
#                           EJEMPLO DE USO
# ==============================================================================

if __name__ == "__main__":
    # Datos de ejemplo (simulando clientes con 2 características)
    print("=" * 60)
    print("        DEMO DE ALGORITMOS DE CLUSTERING")
    print("=" * 60)
    
    # Generar datos de prueba
    np.random.seed(42)
    
    # Cluster 1: Clientes de bajo gasto
    cluster1 = np.random.randn(50, 2) + np.array([0, 0])
    
    # Cluster 2: Clientes de gasto medio
    cluster2 = np.random.randn(50, 2) + np.array([5, 5])
    
    # Cluster 3: Clientes de alto gasto
    cluster3 = np.random.randn(50, 2) + np.array([10, 0])
    
    data = np.vstack([cluster1, cluster2, cluster3])
    
    print("\n" + "=" * 60)
    print("                    K-MEANS")
    print("=" * 60)
    
    kmeans = KMeans(n_clusters=3, max_iterations=100, random_state=42)
    result_kmeans = kmeans.fit(data)
    
    print("\n" + "=" * 60)
    print("                    DBSCAN")
    print("=" * 60)
    
    dbscan = DBSCAN(eps=1.5, min_samples=5)
    result_dbscan = dbscan.fit(data)
    
    print("\n" + "=" * 60)
    print("              HIERARCHICAL")
    print("=" * 60)
    
    hierarchical = HierarchicalClustering(n_clusters=3)
    result_hierarchical = hierarchical.fit(data)
    
    print("\n✅ Demo completado!")
