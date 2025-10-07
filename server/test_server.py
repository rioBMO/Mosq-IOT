"""
Test script for MosQ IoT Inference Server
Tests all endpoints and functionality
"""

import requests
import json
import os
from pathlib import Path

# Configuration
SERVER_URL = "http://127.0.0.1:5000"
API_KEY = "mosq-iot-secure-key-2024"  # Update this to match your .env

def test_health():
    """Test health check endpoint"""
    print("\n" + "="*60)
    print("Testing /health endpoint...")
    print("="*60)
    
    try:
        response = requests.get(f"{SERVER_URL}/health")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_stats():
    """Test stats endpoint"""
    print("\n" + "="*60)
    print("Testing /stats endpoint...")
    print("="*60)
    
    try:
        response = requests.get(f"{SERVER_URL}/stats")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_upload(image_path):
    """Test image upload and classification"""
    print("\n" + "="*60)
    print(f"Testing /upload endpoint with image: {image_path}")
    print("="*60)
    
    if not os.path.exists(image_path):
        print(f"❌ Image file not found: {image_path}")
        return False
    
    try:
        # Prepare files and data
        files = {
            'image': ('test_mosquito.jpg', open(image_path, 'rb'), 'image/jpeg')
        }
        
        data = {
            'device_id': 'TEST-001',
            'timestamp': '1696598400000',
            'rssi': '-45',
            'temperature': '28.5',
            'humidity': '75.0'
        }
        
        headers = {
            'X-API-KEY': API_KEY
        }
        
        # Send request
        response = requests.post(
            f"{SERVER_URL}/upload",
            files=files,
            data=data,
            headers=headers
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        return response.status_code == 200
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_upload_without_api_key(image_path):
    """Test upload without API key (should fail)"""
    print("\n" + "="*60)
    print("Testing /upload without API key (should fail)...")
    print("="*60)
    
    if not os.path.exists(image_path):
        print(f"❌ Image file not found: {image_path}")
        return False
    
    try:
        files = {
            'image': ('test_mosquito.jpg', open(image_path, 'rb'), 'image/jpeg')
        }
        
        data = {
            'device_id': 'TEST-001',
            'timestamp': '1696598400000'
        }
        
        # Send request WITHOUT API key
        response = requests.post(
            f"{SERVER_URL}/upload",
            files=files,
            data=data
        )
        
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        # Should return 401 Unauthorized
        return response.status_code == 401
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def run_all_tests():
    """Run all test cases"""
    print("\n" + "="*60)
    print("🦟 MosQ IoT Server - Test Suite")
    print("="*60)
    
    results = {
        'health': False,
        'stats': False,
        'upload': False,
        'auth': False
    }
    
    # Test health endpoint
    results['health'] = test_health()
    
    # Test stats endpoint
    results['stats'] = test_stats()
    
    # Find a test image
    test_images = [
        'uploads/test_mosquito.jpg',
        'test_image.jpg',
        '../test_image.jpg'
    ]
    
    test_image = None
    for img in test_images:
        if os.path.exists(img):
            test_image = img
            break
    
    if test_image:
        # Test upload with API key
        results['upload'] = test_upload(test_image)
        
        # Test upload without API key
        results['auth'] = test_upload_without_api_key(test_image)
    else:
        print("\n⚠️  No test image found. Skipping upload tests.")
        print("   Place a mosquito image at 'uploads/test_mosquito.jpg' to test upload")
    
    # Print summary
    print("\n" + "="*60)
    print("📊 Test Results Summary")
    print("="*60)
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name.upper()}: {status}")
    
    total_tests = len([r for r in results.values() if r is not False])
    passed_tests = len([r for r in results.values() if r is True])
    
    print(f"\nTotal: {passed_tests}/{total_tests} tests passed")
    print("="*60 + "\n")
    
    return passed_tests == total_tests

if __name__ == "__main__":
    success = run_all_tests()
    exit(0 if success else 1)
