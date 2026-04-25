from flask import Blueprint, request, jsonify
import os
from openai import OpenAI
import json

pricing_bp = Blueprint('pricing_engine', __name__)

@pricing_bp.route("/price-estimate", methods=["POST"])
def price_estimate():
    data = request.json or {}
    api_key = os.getenv("OPENAI_API_KEY")
    area = data.get('area', 0)
    
    if not api_key or api_key == "your_key_here":
        base = area * 5000
        return jsonify({
            "conservative": int(base * 0.85),
            "marketRate": int(base),
            "premium": int(base * 1.15),
            "reasoning": ["Mock estimation (₹5000/sqft base) used because OpenAI key is missing."],
            "pricePerSqft": 5000
        })
        
    client = OpenAI(api_key=api_key)
    
    amenities = data.get('amenities', [])
    amenities_str = ", ".join(amenities) if isinstance(amenities, list) else str(amenities)
    
    prompt = f"""
    You are a real estate pricing expert for Indian properties.
    Given these property details, provide a price estimate.
    Consider: current Indian real estate market (2025), city tier, locality, property size, furnishing, age, amenities, and the location score out of 10.
    
    Property Details:
    Type: {data.get('propertyType')}
    Area: {area} sqft
    Bedrooms: {data.get('bedrooms')}
    Bathrooms: {data.get('bathrooms')}
    City: {data.get('city')}
    Locality: {data.get('locality')}
    Furnishing: {data.get('furnishing')}
    Age of Building: {data.get('ageOfBuilding')} years
    Amenities: {amenities_str}
    Location Score: {data.get('locationScore')}/10
    
    Return ONLY valid JSON with no explanation:
    {{
      "conservative": price_in_rupees_integer,
      "marketRate": price_in_rupees_integer,
      "premium": price_in_rupees_integer,
      "reasoning": ["reason1", "reason2", "reason3"],
      "pricePerSqft": number_integer
    }}
    """
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "user", "content": prompt}
            ],
            response_format={ "type": "json_object" },
            max_tokens=500
        )
        
        result_text = response.choices[0].message.content
        return jsonify(json.loads(result_text))
    except Exception as e:
        base = area * 5000
        return jsonify({
            "conservative": int(base * 0.85),
            "marketRate": int(base),
            "premium": int(base * 1.15),
            "reasoning": [f"Error calling AI: {str(e)}"],
            "pricePerSqft": 5000
        })
