# InsightCluster - Módulo de Machine Learning

## 📋 Descripción General

Este módulo contiene el **backend de Machine Learning** para el proyecto InsightCluster, una aplicación de aprendizaje no supervisado para:

- **Segmentación de clientes**: Agrupar clientes según sus patrones de comportamiento
- **Agrupamiento de reseñas**: Identificar temas recurrentes en opiniones de productos

---

## 📁 Estructura del Módulo

```
ml_backend/
├── __init__.py          # Inicializador del paquete
├── clustering.py        # Algoritmos de clustering (K-Means, DBSCAN, Jerárquico)
├── evaluation.py        # Métricas de evaluación (Inercia, Silhouette, etc.)
├── preprocessing.py     # Preprocesamiento de datos (limpieza, normalización, TF-IDF)
├── api.py               # API REST Flask para comunicación con frontend
├── requirements.txt     # Dependencias del proyecto
└── README.md            # Este archivo
```

---

## 🚀 Instalación y Configuración

### 1. Crear entorno virtual (recomendado)

```bash
# Crear entorno virtual
python -m venv venv

# Activar entorno (Windows)
venv\Scripts\activate

# Activar entorno (Linux/Mac)
source venv/bin/activate
```

### 2. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 3. Ejecutar el servidor

```bash
python api.py
```

El servidor estará disponible en: `http://localhost:5000`

---

## 📊 Algoritmos de Clustering Implementados

### 1. K-Means (Recomendado)

**¿Qué es?**
Algoritmo que divide los datos en K grupos (clusters) basándose en la similitud de características.

**¿Cómo funciona?**
1. Se eligen K centroides iniciales (usando K-Means++)
2. Cada punto se asigna al centroide más cercano
3. Se recalculan los centroides como el promedio de puntos en cada cluster
4. Se repite hasta que los centroides no cambien (convergencia)

**Parámetros:**
| Parámetro | Descripción | Valor por defecto |
|-----------|-------------|-------------------|
| `n_clusters` | Número de clusters (K) | 3 |
| `max_iterations` | Límite de iteraciones | 100 |
| `tolerance` | Umbral de convergencia | 0.0001 |
| `distance_metric` | Métrica de distancia | euclidean |

**Cuándo usar:**
- ✅ Clusters esféricos y bien separados
- ✅ Se conoce aproximadamente el número de grupos
- ✅ Datos numéricos con escalas similares

**Ejemplo de uso:**
```python
from clustering import KMeans

kmeans = KMeans(n_clusters=3, max_iterations=100)
result = kmeans.fit(datos)
print(f"Clusters: {result.labels}")
```

---

### 2. DBSCAN

**¿Qué es?**
Clustering basado en densidad que encuentra grupos de puntos densamente empaquetados y marca outliers.

**¿Cómo funciona?**
1. Para cada punto, encuentra sus vecinos (dentro de radio ε)
2. Si tiene suficientes vecinos (≥ min_samples), es un "punto core"
3. Los puntos core conectados forman un cluster
4. Los puntos sin cluster son ruido (outliers)

**Parámetros:**
| Parámetro | Descripción | Valor por defecto |
|-----------|-------------|-------------------|
| `eps` | Radio de vecindad (ε) | 0.5 |
| `min_samples` | Mínimo de vecinos para ser core | 5 |

**Cuándo usar:**
- ✅ Clusters de forma irregular
- ✅ Datos con ruido/outliers
- ✅ No se conoce el número de clusters

---

### 3. Clustering Jerárquico (Aglomerativo)

**¿Qué es?**
Construye una jerarquía de clusters de abajo hacia arriba, fusionando iterativamente los más similares.

**Cuándo usar:**
- ✅ Visualizar estructura jerárquica de datos
- ✅ Datos pequeños a medianos (costoso computacionalmente)

---

## 📈 Métricas de Evaluación

### 1. Inercia (Within-Cluster Sum of Squares)

**Fórmula:** `Inercia = Σᵢ Σₓ∈Cᵢ ||x - μᵢ||²`

**Interpretación:**
- Mide qué tan compactos son los clusters
- **Menor valor = clusters más compactos = MEJOR**
- Siempre disminuye al aumentar K (usar método del codo)

---

### 2. Coeficiente de Silueta (Silhouette Score)

**Fórmula:** `s(i) = (b(i) - a(i)) / max(a(i), b(i))`

Donde:
- `a(i)` = distancia promedio a puntos del MISMO cluster
- `b(i)` = distancia promedio al cluster VECINO más cercano

**Interpretación:**
| Rango | Calidad |
|-------|---------|
| 0.71 - 1.00 | Estructura fuerte ✅ |
| 0.51 - 0.70 | Estructura razonable ✓ |
| 0.26 - 0.50 | Estructura débil ⚠️ |
| < 0.25 | Sin estructura clara ❌ |

---

### 3. Índice Calinski-Harabasz

**Fórmula:** `CH = [SSB / (k - 1)] / [SSW / (n - k)]`

**Interpretación:**
- Ratio entre dispersión entre-clusters y dentro-clusters
- **Mayor valor = clusters mejor definidos = MEJOR**

---

### 4. Índice Davies-Bouldin

**Fórmula:** `DB = (1/k) × Σᵢ max(j≠i) [(Sᵢ + Sⱼ) / Dᵢⱼ]`

**Interpretación:**
- Mide similaridad promedio entre clusters
- **Menor valor = clusters más distintos = MEJOR**
- Valor mínimo posible: 0

---

## 🔧 API REST - Endpoints

### Flujo de trabajo típico:

```
1. POST /api/upload        → Cargar archivo CSV
2. POST /api/preprocess    → Limpiar y normalizar datos
3. POST /api/train         → Entrenar modelo de clustering
4. GET  /api/metrics       → Ver métricas de evaluación
5. POST /api/export        → Exportar resultados
```

### Endpoints disponibles:

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/health` | Estado del servidor |
| POST | `/api/upload` | Cargar archivo de datos |
| POST | `/api/preprocess` | Preprocesar datos |
| POST | `/api/train` | Entrenar modelo |
| GET | `/api/results` | Obtener resultados |
| GET | `/api/metrics` | Obtener métricas |
| GET | `/api/clusters` | Info por cluster |
| POST | `/api/export` | Exportar resultados |
| GET | `/api/algorithms` | Algoritmos disponibles |
| POST | `/api/find-optimal-k` | Encontrar K óptimo |
| POST | `/api/clear` | Limpiar sesión |

---

## 📝 Ejemplo Completo de Uso

### Usando la API:

```python
import requests

BASE_URL = "http://localhost:5000/api"

# 1. Subir archivo
with open("clientes.csv", "rb") as f:
    response = requests.post(f"{BASE_URL}/upload", files={"file": f})
print(response.json())

# 2. Preprocesar
response = requests.post(f"{BASE_URL}/preprocess", json={
    "normalization_method": "standard",
    "mode": "clients"
})
print(response.json())

# 3. Entrenar modelo
response = requests.post(f"{BASE_URL}/train", json={
    "algorithm": "kmeans",
    "n_clusters": 4,
    "max_iterations": 100,
    "distance_metric": "euclidean"
})
print(response.json())

# 4. Obtener métricas
response = requests.get(f"{BASE_URL}/metrics")
metrics = response.json()["data"]["metrics"]
print(f"Silhouette Score: {metrics['silhouette_score']}")
print(f"Calinski-Harabasz: {metrics['calinski_harabasz']}")
```

### Uso directo de módulos:

```python
import pandas as pd
import numpy as np
from preprocessing import DataPreprocessor
from clustering import KMeans
from evaluation import ClusteringEvaluator

# Cargar datos
df = pd.read_csv("clientes.csv")

# Preprocesar
preprocessor = DataPreprocessor(normalization_method='standard')
result = preprocessor.process(df, mode='clients')

# Entrenar
kmeans = KMeans(n_clusters=4)
clustering_result = kmeans.fit(result.data_numeric)

# Evaluar
evaluator = ClusteringEvaluator()
metrics = evaluator.evaluate(
    result.data_numeric, 
    clustering_result.labels, 
    clustering_result.centroids
)

print(metrics.summary())
```

---

## 🎯 Justificación de Decisiones Técnicas

### ¿Por qué K-Means como algoritmo principal?

1. **Simplicidad**: Fácil de entender e interpretar
2. **Eficiencia**: O(n × k × i) donde n=muestras, k=clusters, i=iteraciones
3. **Escalabilidad**: Funciona bien con grandes datasets
4. **Interpretabilidad**: Los centroides representan el "cliente típico" de cada segmento

### ¿Por qué usamos K-Means++ para inicialización?

La inicialización estándar (aleatoria) puede llevar a:
- Convergencia lenta
- Mínimos locales subóptimos

K-Means++ selecciona centroides iniciales separados entre sí, lo que:
- ✅ Acelera la convergencia
- ✅ Mejora la calidad del resultado final

### ¿Por qué normalización Standard (Z-score)?

```
x_normalizado = (x - μ) / σ
```

- Centra los datos en 0
- Escala a desviación estándar 1
- Necesario porque K-Means usa distancias

Sin normalizar:
- Una variable en miles (monto) dominaría sobre otra en unidades (frecuencia)
- Los clusters se formarían principalmente por la variable con mayor escala

### ¿Por qué TF-IDF para texto?

TF-IDF (Term Frequency - Inverse Document Frequency):
- Da más peso a palabras distintivas
- Reduce importancia de palabras comunes ("el", "la", "de")
- Genera vectores numéricos que K-Means puede procesar

---

## 📊 Interpretación de Resultados

### Ejemplo de interpretación de clusters de clientes:

| Cluster | Nombre Sugerido | Características |
|---------|-----------------|-----------------|
| 0 | "Clientes VIP" | Alta frecuencia, alto gasto, baja recencia |
| 1 | "Clientes Nuevos" | Baja frecuencia, gasto medio, alta antigüedad |
| 2 | "Clientes en Riesgo" | Baja frecuencia, bajo gasto, alta recencia |
| 3 | "Clientes Ocasionales" | Frecuencia media, gasto bajo, recencia media |

### Acciones por segmento:

- **VIP**: Programas de fidelización, acceso anticipado
- **Nuevos**: Onboarding, descuentos de bienvenida
- **En Riesgo**: Campañas de reactivación
- **Ocasionales**: Promociones para aumentar frecuencia

---

## 🔍 Cómo Encontrar el K Óptimo

### Método del Codo (Elbow Method)

1. Entrenar K-Means con K = 2, 3, 4, ..., 10
2. Graficar K vs Inercia
3. Buscar el "codo" donde la inercia deja de bajar significativamente

### Método del Silhouette

1. Entrenar con diferentes K
2. Calcular Silhouette Score para cada K
3. Elegir K con mayor Silhouette

### Usando la API:

```python
response = requests.post(f"{BASE_URL}/find-optimal-k", json={
    "k_min": 2,
    "k_max": 10,
    "method": "silhouette"  # o "calinski", "davies", "elbow"
})
print(f"K óptimo: {response.json()['data']['optimal_k']}")
```

---

## 📦 Dependencias

```
numpy>=1.21.0
pandas>=1.3.0
flask>=2.0.0
flask-cors>=3.0.0
```

---

## 👥 Equipo

- **Persona 2** - Machine Learning Engineer: Implementación de algoritmos, métricas y API

---

## 📅 Fecha

Diciembre 2025

---

## 📄 Licencia

Proyecto académico - Universidad San Carlos de Guatemala
Facultad de Ingeniería - Escuela de Ciencias y Sistemas
