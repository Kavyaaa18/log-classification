import json
import os
import joblib
from datetime import datetime

from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from sklearn.feature_extraction import DictVectorizer
from sklearn.naive_bayes import MultinomialNB


# ==============================
# LOAD DATA
# ==============================
def load_data(path):
    with open(path, "r") as f:
        return json.load(f)


# ==============================
# PREPROCESS
# ==============================
def prepare_data(data):
    # Remove invalid/header logs
    data = [
        d for d in data
        if "lineid date time" not in d["message"].lower()
    ]

    feature_dicts = [item["features"] for item in data]
    labels = [item["level"] for item in data]

    # Dict → Vector
    vectorizer = DictVectorizer(sparse=False)
    X = vectorizer.fit_transform(feature_dicts)

    return X, labels, vectorizer


# ==============================
# TRAIN MODEL
# ==============================
def train_model(X, y):
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )

    model = MultinomialNB()
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)

    metrics = {
        "accuracy": accuracy_score(y_test, y_pred),
        "precision": precision_score(y_test, y_pred, average="weighted", zero_division=0),
        "recall": recall_score(y_test, y_pred, average="weighted", zero_division=0),
        "f1_score": f1_score(y_test, y_pred, average="weighted", zero_division=0)
    }

    return model, metrics


# ==============================
# SAVE MODEL
# ==============================
def save_model(model, vectorizer):
    os.makedirs("model", exist_ok=True)

    version = datetime.now().strftime("%Y%m%d_%H%M%S")

    model_path = f"model/model_{version}.pkl"
    vec_path = f"model/vectorizer_{version}.pkl"

    joblib.dump(model, model_path)
    joblib.dump(vectorizer, vec_path)

    return model_path, vec_path


# ==============================
# CREATE LIGHTWEIGHT JSON MODEL
# ==============================
def create_lightweight_model(model, vectorizer):
    feature_names = vectorizer.get_feature_names_out()

    class_keywords = {}

    for i, label in enumerate(model.classes_):
        probs = model.feature_log_prob_[i]

        # Top 25 important words
        top_indices = probs.argsort()[-25:]
        top_words = [feature_names[j] for j in top_indices]

        class_keywords[label] = top_words

    # Save JSON
    os.makedirs("model", exist_ok=True)

    with open("model/model.json", "w") as f:
        json.dump(class_keywords, f, indent=4)

    print("📦 Lightweight model.json created")


# ==============================
# MAIN
# ==============================
def main():
    print("🚀 Training Started...")

    # Load data
    data = load_data("features.json")

    # Prepare data
    X, y, vectorizer = prepare_data(data)

    # Train model
    model, metrics = train_model(X, y)

    # Print metrics
    print("\n📊 Model Performance:")
    for k, v in metrics.items():
        print(f"{k}: {v:.4f}")

    # Save model + vectorizer
    model_path, vec_path = save_model(model, vectorizer)

    print(f"\n✅ Model saved at: {model_path}")
    print(f"✅ Vectorizer saved at: {vec_path}")

    # Create lightweight JSON
    create_lightweight_model(model, vectorizer)

    print("\n🎯 Training Completed Successfully!")


# ==============================
# RUN
# ==============================
if __name__ == "__main__":
    main()

