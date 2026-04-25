from flask import Blueprint, request, jsonify
import os
from openai import OpenAI
import json

listing_bp = Blueprint('listing_reviewer', __name__)

@listing_bp.route("/review-listing", methods=["POST"])
def review_listing():
    data = request.json or {}
    api_key = os.getenv("OPENAI_API_KEY")
    
    if not api_key or api_key == "your_key_here":
        return jsonify({
            "decision": "review",
            "confidence": 0.65,
            "reasons": ["OpenAI not configured — manual review required"]
        })
        
    client = OpenAI(api_key=api_key)
    
    prompt = f"""
    You are a real estate listing reviewer for PropNest, an Indian property platform.
    Review this listing and decide if it should be approved, rejected, or needs manual review.
    Consider: photo quality, price reasonableness, description authenticity, completeness.
    
    Listing Details:
    Title: {data.get('title')}
    Type: {data.get('type')}
    Price: ₹{data.get('price')}
    Area: {data.get('area')} sqft
    City: {data.get('city')}
    Description: {data.get('description')}
    Builder Verified: {data.get('builderVerified')}
    
    Return ONLY valid JSON with no markdown wrapping:
    {{
      "decision": "approve" | "reject" | "review",
      "confidence": 0.0-1.0,
      "reasons": ["reason1", "reason2"]
    }}
    """
    
    content_blocks = [{"type": "text", "text": prompt}]
    
    for url in data.get('photoUrls', []):
        content_blocks.append({
            "type": "image_url",
            "image_url": {
                "url": url
            }
        })
        
    try:
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "user",
                    "content": content_blocks
                }
            ],
            response_format={ "type": "json_object" },
            max_tokens=500
        )
        
        result_text = response.choices[0].message.content
        return jsonify(json.loads(result_text))
    except Exception as e:
        return jsonify({
            "decision": "review",
            "confidence": 0.0,
            "reasons": [f"Error contacting OpenAI: {str(e)}"]
        })
