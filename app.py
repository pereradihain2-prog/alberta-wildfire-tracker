from flask import Flask, jsonify, render_template
import pandas as pd

app = Flask(__name__)

df = pd.read_csv("data/wildfires.csv")
df["FIRE_START_DATE"] = pd.to_datetime(df["FIRE_START_DATE"], errors="coerce")
df["MONTH"] = df["FIRE_START_DATE"].dt.month

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/fires")
def get_fires():
    fires = df[["YEAR", "LATITUDE", "LONGITUDE", "GENERAL_CAUSE", "SIZE_CLASS", "CURRENT_SIZE", "MONTH"]].dropna()
    return jsonify(fires.to_dict(orient="records"))

if __name__ == "__main__":
    app.run(debug=True)