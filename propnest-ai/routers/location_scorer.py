from flask import Blueprint, request, jsonify
import os
import requests

location_bp = Blueprint('location_scorer', __name__)

@location_bp.route("/score-location", methods=["POST"])
def score_location():
    data = request.json or {}
    lat = data.get('lat', 0.0)
    lng = data.get('lng', 0.0)
    api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    
    if not api_key or api_key == "your_key_here":
        return jsonify({
            "locationScore": 7.5,
            "scoreBreakdown": {
                "transport": 7.5,
                "schools": 7.5,
                "healthcare": 7.5,
                "markets": 7.5,
                "noise": 7.5,
                "traffic": 7.5
            }
        })
        
    def get_places_count(lat, lng, radius, place_type):
        url = f"https://maps.googleapis.com/maps/api/place/nearbysearch/json?location={lat},{lng}&radius={radius}&type={place_type}&key={api_key}"
        try:
            response = requests.get(url)
            res_data = response.json()
            if res_data.get("status") == "OK":
                return len(res_data.get("results", []))
            return 0
        except:
            return 0

    transit_count = get_places_count(lat, lng, 1000, "transit_station")
    school_count = get_places_count(lat, lng, 2000, "school")
    hospital_count = get_places_count(lat, lng, 3000, "hospital")
    store_count = get_places_count(lat, lng, 1000, "supermarket") 
    highway_count = get_places_count(lat, lng, 500, "highway") 
    
    transport_score = min(10.0, transit_count * 2.0)
    school_score = min(10.0, school_count * 2.5)
    healthcare_score = min(10.0, hospital_count * 3.0)
    market_score = min(10.0, store_count * 2.0)
    noise_score = max(0.0, 10.0 - highway_count * 3.0)
    traffic_score = max(0.0, 10.0 - highway_count * 2.0)
    
    final_score = (
        transport_score * 0.25 +
        school_score * 0.20 +
        healthcare_score * 0.20 +
        market_score * 0.20 +
        noise_score * 0.075 +
        traffic_score * 0.075
    )
    
    final_score = max(0.0, min(10.0, final_score))
    
    return jsonify({
        "locationScore": round(final_score, 1),
        "scoreBreakdown": {
            "transport": round(transport_score, 1),
            "schools": round(school_score, 1),
            "healthcare": round(healthcare_score, 1),
            "markets": round(market_score, 1),
            "noise": round(noise_score, 1),
            "traffic": round(traffic_score, 1)
        }
    })
