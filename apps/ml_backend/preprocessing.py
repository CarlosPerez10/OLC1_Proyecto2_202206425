"""
================================================================================
                    MÓDULO DE PREPROCESAMIENTO - InsightCluster
================================================================================

Este módulo se encarga de la limpieza, validación, normalización y 
transformación de los datos de entrada.

FUNCIONALIDADES:
    1. Carga y validación de archivos CSV
    2. Limpieza de datos (valores nulos, duplicados, outliers)
    3. Normalización de características numéricas
    4. Vectorización de texto (TF-IDF para reseñas)
    5. Codificación de variables categóricas

VARIABLES ESPERADAS (según especificación):
===========================================
1.  cliente_id: Identificador único del cliente
2.  frecuencia_compra: Número de compras en un período
3.  monto_total_gastado: Gasto acumulado del cliente
4.  monto_promedio_compra: Promedio gastado por compra
5.  dias_desde_ultima_compra: Tiempo desde última compra
6.  antiguedad_cliente_meses: Tiempo como cliente
7.  canal_principal: Canal más utilizado (web, móvil, tienda)
8.  numero_productos_distintos: Categorías de productos comprados
9.  reseña_id: Identificador único de la reseña
10. texto_reseña: Opinión escrita por el cliente
11. fecha_reseña: Fecha de la reseña
12. producto_categoria: Categoría del producto reseñado
13. longitud_reseña: Número de palabras/caracteres (calculado)

AUTOR: Persona 2 - Machine Learning Engineer
FECHA: Diciembre 2025
================================================================================
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Tuple, Optional, Any, Union
from dataclasses import dataclass
import re
import math
from collections import Counter
import json


# ==============================================================================
#                           CONSTANTES Y CONFIGURACIÓN
# ==============================================================================

# Columnas numéricas para clustering de clientes
NUMERIC_COLUMNS = [
    'frecuencia_compra',
    'monto_total_gastado',
    'monto_promedio_compra',
    'dias_desde_ultima_compra',
    'antiguedad_cliente_meses',
    'numero_productos_distintos'
]

# Columnas categóricas
CATEGORICAL_COLUMNS = [
    'canal_principal',
    'producto_categoria'
]

# Columnas de texto
TEXT_COLUMNS = [
    'texto_reseña'
]

# Columnas de identificación (no usar para clustering)
ID_COLUMNS = [
    'cliente_id',
    'reseña_id'
]


# ==============================================================================
#                           RESULTADO DEL PREPROCESAMIENTO
# ==============================================================================

@dataclass
class PreprocessingResult:
    """
    Resultado del proceso de preprocesamiento.
    
    Atributos:
        data_numeric: Datos numéricos normalizados para clustering
        data_text: Vectores TF-IDF de reseñas (si aplica)
        original_data: DataFrame original limpio
        feature_names: Nombres de las características
        scaler_params: Parámetros de normalización (para nuevos datos)
        text_vectorizer_vocab: Vocabulario TF-IDF (si aplica)
        preprocessing_log: Registro de operaciones realizadas
    """
    data_numeric: np.ndarray
    data_text: Optional[np.ndarray]
    original_data: pd.DataFrame
    feature_names: List[str]
    scaler_params: Dict[str, Any]
    text_vectorizer_vocab: Optional[Dict[str, int]]
    preprocessing_log: List[str]
    
    def to_dict(self) -> dict:
        """Convierte a diccionario para serialización."""
        return {
            "n_samples": len(self.data_numeric),
            "n_features_numeric": self.data_numeric.shape[1] if len(self.data_numeric) > 0 else 0,
            "n_features_text": self.data_text.shape[1] if self.data_text is not None else 0,
            "feature_names": self.feature_names,
            "preprocessing_log": self.preprocessing_log
        }


# ==============================================================================
#                           CARGA DE DATOS
# ==============================================================================

class DataLoader:
    """
    Clase para cargar y validar archivos de datos.
    
    FORMATOS SOPORTADOS:
    ====================
    - CSV (separador coma o punto y coma)
    - JSON
    - Excel (.xlsx, .xls)
    
    Ejemplo:
        >>> loader = DataLoader()
        >>> df = loader.load("clientes.csv")
    """
    
    @staticmethod
    def load(filepath: str, encoding: str = 'utf-8') -> pd.DataFrame:
        """
        Carga un archivo de datos.
        
        Args:
            filepath: Ruta al archivo
            encoding: Codificación del archivo
            
        Returns:
            DataFrame con los datos
            
        Raises:
            ValueError: Si el formato no es soportado
        """
        filepath_lower = filepath.lower()
        
        try:
            if filepath_lower.endswith('.csv'):
                # Intentar con diferentes separadores
                try:
                    df = pd.read_csv(filepath, encoding=encoding)
                except:
                    df = pd.read_csv(filepath, encoding=encoding, sep=';')
                    
            elif filepath_lower.endswith('.json'):
                df = pd.read_json(filepath, encoding=encoding)
                
            elif filepath_lower.endswith(('.xlsx', '.xls')):
                df = pd.read_excel(filepath)
                
            else:
                raise ValueError(f"Formato no soportado: {filepath}")
            
            print(f"✅ Archivo cargado: {len(df)} registros, {len(df.columns)} columnas")
            return df
            
        except Exception as e:
            raise ValueError(f"Error al cargar archivo: {str(e)}")
    
    @staticmethod
    def validate_columns(df: pd.DataFrame, 
                         required_columns: List[str] = None) -> List[str]:
        """
        Valida que el DataFrame tenga las columnas requeridas.
        
        Args:
            df: DataFrame a validar
            required_columns: Lista de columnas requeridas
            
        Returns:
            Lista de columnas faltantes
        """
        if required_columns is None:
            required_columns = NUMERIC_COLUMNS
        
        existing = set(df.columns)
        required = set(required_columns)
        missing = required - existing
        
        return list(missing)


# ==============================================================================
#                           LIMPIEZA DE DATOS
# ==============================================================================

class DataCleaner:
    """
    Clase para limpieza y preparación de datos.
    
    OPERACIONES:
    ============
    1. Eliminación de duplicados
    2. Manejo de valores nulos
    3. Corrección de tipos de datos
    4. Detección y tratamiento de outliers
    
    Ejemplo:
        >>> cleaner = DataCleaner()
        >>> df_clean = cleaner.clean(df)
    """
    
    def __init__(self):
        """Inicializa el limpiador."""
        self.log = []
    
    def clean(self, df: pd.DataFrame, 
              numeric_columns: List[str] = None,
              text_columns: List[str] = None) -> pd.DataFrame:
        """
        Ejecuta el pipeline completo de limpieza.
        
        Args:
            df: DataFrame a limpiar
            numeric_columns: Columnas numéricas
            text_columns: Columnas de texto
            
        Returns:
            DataFrame limpio
        """
        self.log = []
        df = df.copy()
        
        if numeric_columns is None:
            numeric_columns = NUMERIC_COLUMNS
        if text_columns is None:
            text_columns = TEXT_COLUMNS
        
        # 1. Eliminar duplicados
        df = self._remove_duplicates(df)
        
        # 2. Manejar valores nulos
        df = self._handle_missing_values(df, numeric_columns, text_columns)
        
        # 3. Corregir tipos de datos
        df = self._fix_data_types(df, numeric_columns)
        
        # 4. Manejar outliers
        df = self._handle_outliers(df, numeric_columns)
        
        # 5. Limpiar texto
        if text_columns:
            df = self._clean_text(df, text_columns)
        
        # 6. Calcular columnas derivadas
        df = self._add_derived_columns(df, text_columns)
        
        print(f"✅ Limpieza completada: {len(df)} registros finales")
        return df
    
    def _remove_duplicates(self, df: pd.DataFrame) -> pd.DataFrame:
        """Elimina filas duplicadas."""
        initial_count = len(df)
        df = df.drop_duplicates()
        removed = initial_count - len(df)
        
        if removed > 0:
            self.log.append(f"Eliminados {removed} duplicados")
        
        return df
    
    def _handle_missing_values(self, df: pd.DataFrame,
                               numeric_columns: List[str],
                               text_columns: List[str]) -> pd.DataFrame:
        """
        Maneja valores nulos.
        
        ESTRATEGIA:
        ===========
        - Numéricos: Rellenar con la mediana (robusta a outliers)
        - Texto: Rellenar con cadena vacía
        - Categóricos: Rellenar con el valor más frecuente
        """
        for col in df.columns:
            null_count = df[col].isnull().sum()
            
            if null_count > 0:
                if col in numeric_columns:
                    # Usar mediana para numéricos
                    median_val = df[col].median()
                    df[col] = df[col].fillna(median_val)
                    self.log.append(f"'{col}': {null_count} nulos → mediana ({median_val:.2f})")
                    
                elif col in text_columns:
                    # Cadena vacía para texto
                    df[col] = df[col].fillna("")
                    self.log.append(f"'{col}': {null_count} nulos → cadena vacía")
                    
                else:
                    # Moda para categóricos
                    mode_val = df[col].mode()
                    if len(mode_val) > 0:
                        df[col] = df[col].fillna(mode_val[0])
                        self.log.append(f"'{col}': {null_count} nulos → moda")
        
        return df
    
    def _fix_data_types(self, df: pd.DataFrame,
                        numeric_columns: List[str]) -> pd.DataFrame:
        """Corrige tipos de datos."""
        for col in numeric_columns:
            if col in df.columns:
                try:
                    df[col] = pd.to_numeric(df[col], errors='coerce')
                except:
                    pass
        
        return df
    
    def _handle_outliers(self, df: pd.DataFrame,
                         numeric_columns: List[str],
                         method: str = 'iqr') -> pd.DataFrame:
        """
        Detecta y maneja outliers.
        
        MÉTODO IQR:
        ===========
        Un valor es outlier si está fuera del rango:
        [Q1 - 1.5*IQR, Q3 + 1.5*IQR]
        
        Donde:
        - Q1 = Primer cuartil (percentil 25)
        - Q3 = Tercer cuartil (percentil 75)
        - IQR = Q3 - Q1 (Rango Intercuartílico)
        
        Los outliers se reemplazan con los límites (capping).
        """
        for col in numeric_columns:
            if col not in df.columns:
                continue
                
            Q1 = df[col].quantile(0.25)
            Q3 = df[col].quantile(0.75)
            IQR = Q3 - Q1
            
            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR
            
            # Contar outliers
            outliers = ((df[col] < lower_bound) | (df[col] > upper_bound)).sum()
            
            if outliers > 0:
                # Aplicar capping (reemplazar con límites)
                df[col] = df[col].clip(lower_bound, upper_bound)
                self.log.append(f"'{col}': {outliers} outliers tratados (IQR)")
        
        return df
    
    def _clean_text(self, df: pd.DataFrame,
                    text_columns: List[str]) -> pd.DataFrame:
        """
        Limpia columnas de texto.
        
        OPERACIONES:
        ============
        1. Convertir a minúsculas
        2. Eliminar caracteres especiales
        3. Eliminar números (opcional)
        4. Eliminar espacios múltiples
        """
        for col in text_columns:
            if col not in df.columns:
                continue
            
            df[col] = df[col].astype(str)
            df[col] = df[col].str.lower()  # Minúsculas
            df[col] = df[col].str.replace(r'[^\w\s]', ' ', regex=True)  # Caracteres especiales
            df[col] = df[col].str.replace(r'\s+', ' ', regex=True)  # Espacios múltiples
            df[col] = df[col].str.strip()  # Espacios al inicio/final
            
            self.log.append(f"'{col}': texto limpiado")
        
        return df
    
    def _add_derived_columns(self, df: pd.DataFrame,
                             text_columns: List[str]) -> pd.DataFrame:
        """
        Calcula columnas derivadas.
        
        Por ejemplo: longitud_reseña a partir de texto_reseña
        """
        for col in text_columns:
            if col in df.columns:
                length_col = f"longitud_{col.replace('texto_', '')}"
                df[length_col] = df[col].str.split().str.len()
                self.log.append(f"Columna calculada: '{length_col}'")
        
        return df
    
    def get_log(self) -> List[str]:
        """Retorna el registro de operaciones."""
        return self.log


# ==============================================================================
#                           NORMALIZACIÓN
# ==============================================================================

class DataNormalizer:
    """
    Clase para normalización de características numéricas.
    
    MÉTODOS DISPONIBLES:
    ====================
    1. Standard Scaler (Z-score): (x - μ) / σ
       - Centra en 0, escala a desviación estándar 1
       - Ideal cuando hay distribución normal
    
    2. MinMax Scaler: (x - min) / (max - min)
       - Escala a rango [0, 1]
       - Sensible a outliers
    
    3. Robust Scaler: (x - mediana) / IQR
       - Usa mediana e IQR
       - Robusto a outliers
    
    Ejemplo:
        >>> normalizer = DataNormalizer(method='standard')
        >>> X_normalized = normalizer.fit_transform(X)
    """
    
    def __init__(self, method: str = 'standard'):
        """
        Inicializa el normalizador.
        
        Args:
            method: 'standard', 'minmax', o 'robust'
        """
        self.method = method
        self.params = {}  # Parámetros aprendidos (para transform)
        self._fitted = False
    
    def fit(self, X: np.ndarray, feature_names: List[str] = None) -> 'DataNormalizer':
        """
        Aprende los parámetros de normalización.
        
        Args:
            X: Datos de entrada (n_samples, n_features)
            feature_names: Nombres de las características (opcional)
            
        Returns:
            self (para encadenamiento)
        """
        X = np.array(X, dtype=float)
        
        if feature_names is None:
            feature_names = [f"feature_{i}" for i in range(X.shape[1])]
        
        self.params = {'feature_names': feature_names, 'method': self.method}
        
        if self.method == 'standard':
            # Z-score: (x - μ) / σ
            self.params['mean'] = np.mean(X, axis=0)
            self.params['std'] = np.std(X, axis=0)
            # Evitar división por cero
            self.params['std'][self.params['std'] == 0] = 1
            
        elif self.method == 'minmax':
            # MinMax: (x - min) / (max - min)
            self.params['min'] = np.min(X, axis=0)
            self.params['max'] = np.max(X, axis=0)
            # Evitar división por cero
            range_vals = self.params['max'] - self.params['min']
            range_vals[range_vals == 0] = 1
            self.params['range'] = range_vals
            
        elif self.method == 'robust':
            # Robust: (x - mediana) / IQR
            self.params['median'] = np.median(X, axis=0)
            q1 = np.percentile(X, 25, axis=0)
            q3 = np.percentile(X, 75, axis=0)
            iqr = q3 - q1
            iqr[iqr == 0] = 1  # Evitar división por cero
            self.params['iqr'] = iqr
        
        else:
            raise ValueError(f"Método '{self.method}' no soportado")
        
        self._fitted = True
        return self
    
    def transform(self, X: np.ndarray) -> np.ndarray:
        """
        Aplica la normalización a los datos.
        
        Args:
            X: Datos a transformar
            
        Returns:
            Datos normalizados
            
        Raises:
            ValueError: Si no se ha llamado a fit() antes
        """
        if not self._fitted:
            raise ValueError("Debe llamar a fit() antes de transform()")
        
        X = np.array(X, dtype=float)
        
        if self.method == 'standard':
            return (X - self.params['mean']) / self.params['std']
        
        elif self.method == 'minmax':
            return (X - self.params['min']) / self.params['range']
        
        elif self.method == 'robust':
            return (X - self.params['median']) / self.params['iqr']
    
    def fit_transform(self, X: np.ndarray, 
                      feature_names: List[str] = None) -> np.ndarray:
        """
        Combina fit() y transform() en una sola llamada.
        
        Args:
            X: Datos de entrada
            feature_names: Nombres de características
            
        Returns:
            Datos normalizados
        """
        return self.fit(X, feature_names).transform(X)
    
    def inverse_transform(self, X_normalized: np.ndarray) -> np.ndarray:
        """
        Revierte la normalización.
        
        Útil para interpretar los centroides en escala original.
        
        Args:
            X_normalized: Datos normalizados
            
        Returns:
            Datos en escala original
        """
        if not self._fitted:
            raise ValueError("Debe llamar a fit() antes")
        
        X = np.array(X_normalized, dtype=float)
        
        if self.method == 'standard':
            return X * self.params['std'] + self.params['mean']
        
        elif self.method == 'minmax':
            return X * self.params['range'] + self.params['min']
        
        elif self.method == 'robust':
            return X * self.params['iqr'] + self.params['median']
    
    def get_params(self) -> Dict[str, Any]:
        """Retorna los parámetros aprendidos."""
        return self.params


# ==============================================================================
#                           VECTORIZACIÓN DE TEXTO (TF-IDF)
# ==============================================================================

class TFIDFVectorizer:
    """
    Implementación de TF-IDF para vectorización de texto.
    
    ¿QUÉ ES TF-IDF?
    ===============
    TF-IDF (Term Frequency - Inverse Document Frequency) convierte
    texto en vectores numéricos, dando más peso a palabras importantes.
    
    FÓRMULA:
    ========
    TF-IDF(t, d) = TF(t, d) × IDF(t)
    
    Donde:
    - TF(t, d) = frecuencia del término t en documento d
    - IDF(t) = log(N / df(t))
    - N = número total de documentos
    - df(t) = documentos que contienen el término t
    
    INTUICIÓN:
    ==========
    - Palabras muy frecuentes en un documento → alto TF
    - Palabras raras en el corpus → alto IDF
    - Palabras comunes en todos los documentos → bajo IDF
    - "el", "la", "de" → TF-IDF bajo (aparecen en todos)
    - "excelente", "terrible" → TF-IDF alto (distintivas)
    
    Ejemplo:
        >>> vectorizer = TFIDFVectorizer(max_features=100)
        >>> vectors = vectorizer.fit_transform(documents)
    """
    
    def __init__(self, 
                 max_features: int = 1000,
                 min_df: int = 2,
                 max_df: float = 0.95,
                 ngram_range: Tuple[int, int] = (1, 1)):
        """
        Inicializa el vectorizador.
        
        Args:
            max_features: Número máximo de términos en el vocabulario
            min_df: Mínimo de documentos en que debe aparecer un término
            max_df: Máxima proporción de documentos (filtrar términos muy comunes)
            ngram_range: Rango de n-gramas (1,1)=unigramas, (1,2)=uni+bigramas
        """
        self.max_features = max_features
        self.min_df = min_df
        self.max_df = max_df
        self.ngram_range = ngram_range
        
        self.vocabulary_ = {}  # término → índice
        self.idf_ = {}  # término → valor IDF
        self._fitted = False
        
        # Stop words en español (palabras comunes a ignorar)
        self.stop_words = {
            'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas',
            'de', 'del', 'al', 'a', 'ante', 'bajo', 'con', 'contra',
            'desde', 'en', 'entre', 'hacia', 'hasta', 'para', 'por',
            'según', 'sin', 'sobre', 'tras', 'y', 'o', 'pero', 'mas',
            'porque', 'que', 'quien', 'cual', 'cuyo', 'donde', 'cuando',
            'como', 'si', 'no', 'ni', 'se', 'me', 'te', 'le', 'lo',
            'nos', 'os', 'les', 'su', 'sus', 'mi', 'mis', 'tu', 'tus',
            'es', 'son', 'era', 'fueron', 'ser', 'sido', 'siendo',
            'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos',
            'muy', 'más', 'menos', 'mucho', 'poco', 'todo', 'nada',
            'también', 'solo', 'ya', 'siempre', 'nunca', 'ahora',
            'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was',
            'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do',
            'does', 'did', 'will', 'would', 'could', 'should', 'may',
            'might', 'must', 'shall', 'can', 'need', 'dare', 'ought',
            'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by',
            'from', 'up', 'about', 'into', 'through', 'during', 'before',
            'after', 'above', 'below', 'between', 'under', 'again',
            'further', 'then', 'once', 'here', 'there', 'when', 'where',
            'why', 'how', 'all', 'each', 'few', 'more', 'most', 'other',
            'some', 'such', 'no', 'not', 'only', 'own', 'same', 'so',
            'than', 'too', 'very', 'just', 'i', 'me', 'my', 'myself',
            'we', 'our', 'ours', 'ourselves', 'you', 'your', 'yours',
            'yourself', 'yourselves', 'he', 'him', 'his', 'himself',
            'she', 'her', 'hers', 'herself', 'it', 'its', 'itself',
            'they', 'them', 'their', 'theirs', 'themselves', 'what',
            'which', 'who', 'whom', 'this', 'that', 'these', 'those'
        }
    
    def _tokenize(self, text: str) -> List[str]:
        """
        Tokeniza un texto en palabras.
        
        Args:
            text: Texto a tokenizar
            
        Returns:
            Lista de tokens
        """
        # Convertir a minúsculas y dividir por espacios
        tokens = text.lower().split()
        
        # Filtrar stop words y tokens muy cortos
        tokens = [t for t in tokens 
                  if t not in self.stop_words and len(t) > 2]
        
        return tokens
    
    def _generate_ngrams(self, tokens: List[str]) -> List[str]:
        """
        Genera n-gramas a partir de tokens.
        
        Args:
            tokens: Lista de tokens
            
        Returns:
            Lista de n-gramas
        """
        ngrams = []
        
        for n in range(self.ngram_range[0], self.ngram_range[1] + 1):
            for i in range(len(tokens) - n + 1):
                ngram = ' '.join(tokens[i:i+n])
                ngrams.append(ngram)
        
        return ngrams
    
    def fit(self, documents: List[str]) -> 'TFIDFVectorizer':
        """
        Aprende el vocabulario y los valores IDF del corpus.
        
        Args:
            documents: Lista de documentos (strings)
            
        Returns:
            self (para encadenamiento)
        """
        n_docs = len(documents)
        
        # Contar frecuencia de documentos por término
        doc_freq = Counter()
        
        for doc in documents:
            tokens = self._tokenize(doc)
            ngrams = self._generate_ngrams(tokens)
            # Contar cada término una vez por documento
            unique_terms = set(ngrams)
            doc_freq.update(unique_terms)
        
        # Filtrar por min_df y max_df
        max_docs = int(self.max_df * n_docs) if self.max_df < 1 else int(self.max_df)
        
        valid_terms = {term: freq for term, freq in doc_freq.items()
                       if self.min_df <= freq <= max_docs}
        
        # Ordenar por frecuencia y tomar los top max_features
        sorted_terms = sorted(valid_terms.items(), 
                             key=lambda x: x[1], reverse=True)
        top_terms = sorted_terms[:self.max_features]
        
        # Construir vocabulario
        self.vocabulary_ = {term: idx for idx, (term, _) in enumerate(top_terms)}
        
        # Calcular IDF
        # IDF(t) = log((1 + n) / (1 + df(t))) + 1  (suavizado)
        for term, idx in self.vocabulary_.items():
            df = doc_freq[term]
            idf = math.log((1 + n_docs) / (1 + df)) + 1
            self.idf_[term] = idf
        
        self._fitted = True
        print(f"✅ Vocabulario TF-IDF: {len(self.vocabulary_)} términos")
        
        return self
    
    def transform(self, documents: List[str]) -> np.ndarray:
        """
        Transforma documentos en vectores TF-IDF.
        
        Args:
            documents: Lista de documentos
            
        Returns:
            Matriz de vectores TF-IDF (n_docs x n_features)
        """
        if not self._fitted:
            raise ValueError("Debe llamar a fit() antes de transform()")
        
        n_docs = len(documents)
        n_features = len(self.vocabulary_)
        
        # Matriz de resultado
        tfidf_matrix = np.zeros((n_docs, n_features))
        
        for doc_idx, doc in enumerate(documents):
            tokens = self._tokenize(doc)
            ngrams = self._generate_ngrams(tokens)
            
            # Contar frecuencia de términos en este documento
            term_freq = Counter(ngrams)
            
            # Calcular TF-IDF
            for term, freq in term_freq.items():
                if term in self.vocabulary_:
                    feat_idx = self.vocabulary_[term]
                    tf = freq  # Frecuencia del término
                    idf = self.idf_[term]
                    tfidf_matrix[doc_idx, feat_idx] = tf * idf
            
            # Normalizar el vector (L2)
            norm = np.linalg.norm(tfidf_matrix[doc_idx])
            if norm > 0:
                tfidf_matrix[doc_idx] /= norm
        
        return tfidf_matrix
    
    def fit_transform(self, documents: List[str]) -> np.ndarray:
        """Combina fit() y transform()."""
        return self.fit(documents).transform(documents)
    
    def get_feature_names(self) -> List[str]:
        """Retorna los nombres de las características (términos)."""
        # Ordenar por índice
        return [term for term, idx in 
                sorted(self.vocabulary_.items(), key=lambda x: x[1])]
    
    def get_vocabulary(self) -> Dict[str, int]:
        """Retorna el vocabulario."""
        return self.vocabulary_


# ==============================================================================
#                           CODIFICACIÓN CATEGÓRICA
# ==============================================================================

class CategoricalEncoder:
    """
    Codificador para variables categóricas.
    
    MÉTODOS:
    ========
    1. Label Encoding: Asigna un número a cada categoría
    2. One-Hot Encoding: Crea columnas binarias por categoría
    
    Ejemplo:
        >>> encoder = CategoricalEncoder(method='onehot')
        >>> encoded = encoder.fit_transform(df['canal_principal'])
    """
    
    def __init__(self, method: str = 'label'):
        """
        Inicializa el codificador.
        
        Args:
            method: 'label' o 'onehot'
        """
        self.method = method
        self.mapping = {}  # categoría → código
        self._fitted = False
    
    def fit(self, values: pd.Series) -> 'CategoricalEncoder':
        """
        Aprende las categorías.
        
        Args:
            values: Serie con valores categóricos
            
        Returns:
            self
        """
        unique_values = values.unique()
        self.mapping = {val: idx for idx, val in enumerate(sorted(str(v) for v in unique_values))}
        self._fitted = True
        return self
    
    def transform(self, values: pd.Series) -> np.ndarray:
        """
        Transforma valores categóricos a numéricos.
        
        Args:
            values: Serie con valores categóricos
            
        Returns:
            Array codificado
        """
        if not self._fitted:
            raise ValueError("Debe llamar a fit() antes")
        
        if self.method == 'label':
            return np.array([self.mapping.get(str(v), -1) for v in values])
        
        elif self.method == 'onehot':
            n_samples = len(values)
            n_categories = len(self.mapping)
            encoded = np.zeros((n_samples, n_categories))
            
            for i, v in enumerate(values):
                if str(v) in self.mapping:
                    encoded[i, self.mapping[str(v)]] = 1
            
            return encoded
    
    def fit_transform(self, values: pd.Series) -> np.ndarray:
        """Combina fit() y transform()."""
        return self.fit(values).transform(values)
    
    def get_categories(self) -> List[str]:
        """Retorna las categorías aprendidas."""
        return list(self.mapping.keys())


# ==============================================================================
#                           PREPROCESADOR COMPLETO
# ==============================================================================

class DataPreprocessor:
    """
    Pipeline completo de preprocesamiento para InsightCluster.
    
    Este es el punto de entrada principal para preparar los datos
    antes del clustering.
    
    PIPELINE:
    =========
    1. Carga de datos
    2. Limpieza (nulos, duplicados, outliers)
    3. Normalización de numéricos
    4. Vectorización de texto (TF-IDF)
    5. Codificación de categóricos
    
    Ejemplo:
        >>> preprocessor = DataPreprocessor()
        >>> result = preprocessor.process("clientes.csv")
        >>> X = result.data_numeric  # Listo para clustering
    """
    
    def __init__(self, 
                 normalization_method: str = 'standard',
                 max_tfidf_features: int = 500):
        """
        Inicializa el preprocesador.
        
        Args:
            normalization_method: Método de normalización ('standard', 'minmax', 'robust')
            max_tfidf_features: Número máximo de características TF-IDF
        """
        self.normalization_method = normalization_method
        self.max_tfidf_features = max_tfidf_features
        
        self.cleaner = DataCleaner()
        self.normalizer = DataNormalizer(method=normalization_method)
        self.tfidf = TFIDFVectorizer(max_features=max_tfidf_features)
        
        self.preprocessing_log = []
    
    def process(self, data_source: Union[str, pd.DataFrame],
                numeric_columns: List[str] = None,
                text_columns: List[str] = None,
                categorical_columns: List[str] = None,
                mode: str = 'clients') -> PreprocessingResult:
        """
        Ejecuta el pipeline completo de preprocesamiento.
        
        Args:
            data_source: Ruta al archivo o DataFrame
            numeric_columns: Columnas numéricas a usar
            text_columns: Columnas de texto a vectorizar
            categorical_columns: Columnas categóricas a codificar
            mode: 'clients' (segmentación de clientes) o 'reviews' (agrupamiento de reseñas)
            
        Returns:
            PreprocessingResult con los datos procesados
        """
        self.preprocessing_log = []
        
        # 1. Cargar datos
        if isinstance(data_source, str):
            self.preprocessing_log.append(f"Cargando archivo: {data_source}")
            df = DataLoader.load(data_source)
        else:
            df = data_source.copy()
            self.preprocessing_log.append("Datos recibidos como DataFrame")
        
        self.preprocessing_log.append(f"Registros iniciales: {len(df)}")
        
        # 2. Determinar columnas según el modo
        if numeric_columns is None:
            # Detectar columnas numéricas automáticamente
            numeric_columns = [col for col in NUMERIC_COLUMNS if col in df.columns]
            if not numeric_columns:
                numeric_columns = df.select_dtypes(include=[np.number]).columns.tolist()
        
        if text_columns is None:
            text_columns = [col for col in TEXT_COLUMNS if col in df.columns]
        
        if categorical_columns is None:
            categorical_columns = [col for col in CATEGORICAL_COLUMNS if col in df.columns]
        
        self.preprocessing_log.append(f"Columnas numéricas: {numeric_columns}")
        self.preprocessing_log.append(f"Columnas de texto: {text_columns}")
        
        # 3. Limpiar datos
        self.preprocessing_log.append("Limpiando datos...")
        df_clean = self.cleaner.clean(df, numeric_columns, text_columns)
        self.preprocessing_log.extend(self.cleaner.get_log())
        
        # 4. Extraer y normalizar datos numéricos
        if numeric_columns:
            X_numeric = df_clean[numeric_columns].values
            X_normalized = self.normalizer.fit_transform(X_numeric, numeric_columns)
            self.preprocessing_log.append(f"Normalización aplicada: {self.normalization_method}")
        else:
            X_normalized = np.array([])
        
        # 5. Vectorizar texto si hay columnas de texto
        X_text = None
        text_vocab = None
        
        if text_columns and mode == 'reviews':
            # Combinar todas las columnas de texto
            text_data = df_clean[text_columns[0]].tolist()
            
            self.preprocessing_log.append("Vectorizando texto (TF-IDF)...")
            X_text = self.tfidf.fit_transform(text_data)
            text_vocab = self.tfidf.get_vocabulary()
            self.preprocessing_log.append(f"Características de texto: {X_text.shape[1]}")
        
        # 6. Combinar características si es necesario
        if mode == 'reviews' and X_text is not None:
            # Para reseñas, usar principalmente TF-IDF
            if len(X_normalized) > 0:
                # Combinar numéricos + texto
                data_combined = np.hstack([X_normalized, X_text])
                feature_names = numeric_columns + self.tfidf.get_feature_names()
            else:
                data_combined = X_text
                feature_names = self.tfidf.get_feature_names()
        else:
            # Para clientes, usar solo numéricos
            data_combined = X_normalized
            feature_names = numeric_columns
        
        self.preprocessing_log.append(f"Registros finales: {len(df_clean)}")
        self.preprocessing_log.append(f"Características totales: {data_combined.shape[1] if len(data_combined) > 0 else 0}")
        
        print("✅ Preprocesamiento completado")
        
        return PreprocessingResult(
            data_numeric=data_combined,
            data_text=X_text,
            original_data=df_clean,
            feature_names=feature_names,
            scaler_params=self.normalizer.get_params(),
            text_vectorizer_vocab=text_vocab,
            preprocessing_log=self.preprocessing_log
        )
    
    def process_new_data(self, new_data: Union[str, pd.DataFrame],
                         numeric_columns: List[str] = None) -> np.ndarray:
        """
        Procesa nuevos datos usando los parámetros ya aprendidos.
        
        Útil para predecir cluster de nuevos clientes.
        
        Args:
            new_data: Nuevos datos a procesar
            numeric_columns: Columnas numéricas
            
        Returns:
            Datos normalizados listos para predict()
        """
        if isinstance(new_data, str):
            df = DataLoader.load(new_data)
        else:
            df = new_data.copy()
        
        if numeric_columns is None:
            numeric_columns = [col for col in NUMERIC_COLUMNS if col in df.columns]
        
        X = df[numeric_columns].values
        return self.normalizer.transform(X)


# ==============================================================================
#                           EJEMPLO DE USO
# ==============================================================================

if __name__ == "__main__":
    print("=" * 60)
    print("        DEMO DE PREPROCESAMIENTO")
    print("=" * 60)
    
    # Crear datos de ejemplo
    np.random.seed(42)
    
    n_samples = 100
    
    data = {
        'cliente_id': [f'C{i:04d}' for i in range(n_samples)],
        'frecuencia_compra': np.random.randint(1, 50, n_samples),
        'monto_total_gastado': np.random.uniform(100, 10000, n_samples),
        'monto_promedio_compra': np.random.uniform(50, 500, n_samples),
        'dias_desde_ultima_compra': np.random.randint(1, 365, n_samples),
        'antiguedad_cliente_meses': np.random.randint(1, 60, n_samples),
        'numero_productos_distintos': np.random.randint(1, 20, n_samples),
        'canal_principal': np.random.choice(['web', 'movil', 'tienda'], n_samples),
        'texto_reseña': [
            'Excelente producto muy buena calidad',
            'Malo no funciona',
            'Regular podría mejorar',
            'Perfecto me encantó la entrega rápida'
        ] * 25
    }
    
    df = pd.DataFrame(data)
    
    # Añadir algunos valores nulos para probar limpieza
    df.loc[5, 'frecuencia_compra'] = np.nan
    df.loc[10, 'monto_total_gastado'] = np.nan
    
    print("\n📊 Datos de ejemplo creados")
    print(f"   {len(df)} registros, {len(df.columns)} columnas")
    
    # Preprocesar
    preprocessor = DataPreprocessor()
    result = preprocessor.process(df, mode='clients')
    
    print("\n📋 Registro de preprocesamiento:")
    for log_entry in result.preprocessing_log:
        print(f"   → {log_entry}")
    
    print(f"\n✅ Datos listos: shape = {result.data_numeric.shape}")
