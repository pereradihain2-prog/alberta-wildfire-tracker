from datetime import datetime

from flask import Flask, jsonify, render_template
import pandas as pd

app = Flask(__name__)

df = pd.read_csv("data/wildfires.csv", low_memory=False)
df["FIRE_START_DATE"] = pd.to_datetime(df["FIRE_START_DATE"], errors="coerce")
df["MONTH"] = df["FIRE_START_DATE"].dt.month

CORE_COLUMNS = ["YEAR", "LATITUDE", "LONGITUDE", "GENERAL_CAUSE", "SIZE_CLASS", "CURRENT_SIZE", "MONTH"]


def page_context():
    return {"last_updated": datetime.now().strftime("%b %d, %Y %I:%M %p")}


@app.route("/")
def index():
    return render_template("index.html", active="dashboard", **page_context())


@app.route("/map")
def map_explorer():
    return render_template("map.html", active="map", **page_context())


@app.route("/analytics")
def analytics():
    return render_template("analytics.html", active="analytics", **page_context())


@app.route("/causes")
def causes():
    return render_template("causes.html", active="causes", **page_context())


@app.route("/about")
def about():
    return render_template("about.html", active="about", **page_context())


@app.route("/api/fires")
def get_fires():
    fires = df[CORE_COLUMNS + ["FIRE_NUMBER", "FIRE_NAME", "FIRE_START_DATE"]].dropna(subset=CORE_COLUMNS).copy()
    fires["FIRE_START_DATE"] = fires["FIRE_START_DATE"].dt.strftime("%b %d, %Y")
    fires = fires.fillna({"FIRE_NUMBER": "", "FIRE_NAME": "", "FIRE_START_DATE": ""})
    return jsonify(fires.to_dict(orient="records"))


@app.route("/api/analytics")
def get_analytics():
    base = df[["YEAR", "CURRENT_SIZE", "SIZE_CLASS"]].dropna(subset=["YEAR", "CURRENT_SIZE"])

    by_year = base.groupby("YEAR")["CURRENT_SIZE"].agg(count="count", hectares="sum").reset_index()
    size_classes = base.dropna(subset=["SIZE_CLASS"]).groupby("SIZE_CLASS")["CURRENT_SIZE"].agg(
        count="count", hectares="sum"
    ).reset_index()

    top_cols = ["YEAR", "FIRE_NUMBER", "FIRE_NAME", "GENERAL_CAUSE", "SIZE_CLASS", "CURRENT_SIZE", "FIRE_START_DATE"]
    top = df[top_cols].dropna(subset=["CURRENT_SIZE"]).nlargest(10, "CURRENT_SIZE").copy()
    top["FIRE_START_DATE"] = top["FIRE_START_DATE"].dt.strftime("%b %d, %Y")
    top = top.fillna({"FIRE_NUMBER": "", "FIRE_NAME": "", "GENERAL_CAUSE": "Unknown",
                      "SIZE_CLASS": "", "FIRE_START_DATE": ""})

    return jsonify({
        "by_year": by_year.to_dict(orient="records"),
        "size_classes": size_classes.to_dict(orient="records"),
        "top_fires": top.to_dict(orient="records"),
    })


@app.route("/api/causes")
def get_causes():
    base = df[["GENERAL_CAUSE", "CURRENT_SIZE", "YEAR"]].dropna()
    stats = base.groupby("GENERAL_CAUSE")["CURRENT_SIZE"].agg(
        count="count", hectares="sum", avg_size="mean"
    ).reset_index().sort_values("count", ascending=False)
    return jsonify(stats.to_dict(orient="records"))


if __name__ == "__main__":
    app.run(debug=True)
