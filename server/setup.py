"""
Quick setup script for MosQ IoT Inference Server
"""

import os
import sys
import subprocess
from pathlib import Path

def print_header(text):
    """Print formatted header"""
    print("\n" + "="*60)
    print(f"  {text}")
    print("="*60)

def check_python_version():
    """Check if Python version is compatible"""
    print_header("Checking Python Version")
    
    version = sys.version_info
    print(f"Python version: {version.major}.{version.minor}.{version.micro}")
    
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        print("❌ Python 3.8+ is required")
        return False
    
    print("✅ Python version compatible")
    return True

def check_venv():
    """Check if running in virtual environment"""
    print_header("Checking Virtual Environment")
    
    if hasattr(sys, 'real_prefix') or (hasattr(sys, 'base_prefix') and sys.base_prefix != sys.prefix):
        print("✅ Running in virtual environment")
        return True
    else:
        print("⚠️  Not running in virtual environment")
        print("   It's recommended to use a virtual environment")
        response = input("   Continue anyway? (y/n): ")
        return response.lower() == 'y'

def install_dependencies():
    """Install required packages"""
    print_header("Installing Dependencies")
    
    print("Installing packages from requirements.txt...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("✅ Dependencies installed successfully")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ Failed to install dependencies: {e}")
        return False

def check_model_files():
    """Check if model files exist"""
    print_header("Checking Model Files")
    
    models_dir = Path("models")
    models_dir.mkdir(exist_ok=True)
    
    keras_models = list(models_dir.glob("*.h5")) + list(models_dir.glob("*.keras"))
    tflite_models = list(models_dir.glob("*.tflite"))
    
    if tflite_models:
        print(f"✅ Found TFLite model: {tflite_models[0]}")
        return True
    elif keras_models:
        print(f"⚠️  Found Keras model: {keras_models[0]}")
        print("   TFLite model not found. Need to convert.")
        response = input("   Run model conversion now? (y/n): ")
        if response.lower() == 'y':
            try:
                subprocess.check_call([sys.executable, "convert_model.py"])
                return True
            except subprocess.CalledProcessError:
                print("❌ Model conversion failed")
                return False
        return False
    else:
        print("❌ No model files found in models/ directory")
        print("   Please place your trained model (best_mnv2.h5 or dbd_classifier_final.keras)")
        print("   in the models/ directory and run this script again.")
        return False

def check_firebase_creds():
    """Check if Firebase credentials exist"""
    print_header("Checking Firebase Credentials")
    
    creds_file = Path("service-account-key.json")
    
    if creds_file.exists():
        print("✅ Firebase credentials found")
        return True
    else:
        print("⚠️  Firebase credentials not found")
        print("   Download your Firebase service account JSON file and save it as:")
        print("   server/service-account-key.json")
        response = input("   Continue without Firebase? (y/n): ")
        return response.lower() == 'y'

def check_env_file():
    """Check if .env file exists"""
    print_header("Checking Environment Configuration")
    
    env_file = Path(".env")
    
    if env_file.exists():
        print("✅ .env file found")
        return True
    else:
        print("⚠️  .env file not found")
        if Path(".env.example").exists():
            response = input("   Copy from .env.example? (y/n): ")
            if response.lower() == 'y':
                import shutil
                shutil.copy(".env.example", ".env")
                print("✅ Created .env file from template")
                print("   Please review and update the values in .env")
                return True
        return False

def create_directories():
    """Create required directories"""
    print_header("Creating Directories")
    
    dirs = ['models', 'uploads', 'logs']
    
    for dir_name in dirs:
        Path(dir_name).mkdir(exist_ok=True)
        print(f"✅ Created {dir_name}/")
    
    return True

def run_tests():
    """Run server tests"""
    print_header("Running Tests")
    
    response = input("Run server tests? (y/n): ")
    if response.lower() == 'y':
        try:
            subprocess.check_call([sys.executable, "test_server.py"])
            return True
        except subprocess.CalledProcessError:
            print("⚠️  Some tests failed")
            return False
    return True

def main():
    """Main setup routine"""
    print("\n" + "="*60)
    print("  🦟 MosQ IoT Inference Server - Setup")
    print("="*60)
    
    steps = [
        ("Python Version", check_python_version),
        ("Virtual Environment", check_venv),
        ("Directories", create_directories),
        ("Environment Config", check_env_file),
        ("Dependencies", install_dependencies),
        ("Model Files", check_model_files),
        ("Firebase Credentials", check_firebase_creds),
    ]
    
    results = []
    
    for step_name, step_func in steps:
        try:
            result = step_func()
            results.append((step_name, result))
            if not result:
                print(f"\n⚠️  {step_name} check failed or skipped")
        except Exception as e:
            print(f"\n❌ Error in {step_name}: {e}")
            results.append((step_name, False))
    
    # Summary
    print_header("Setup Summary")
    
    for step_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{step_name}: {status}")
    
    all_passed = all(result for _, result in results)
    
    if all_passed:
        print_header("Setup Complete!")
        print("\n✅ Server is ready to run!")
        print("\nNext steps:")
        print("  1. Review and update .env configuration")
        print("  2. Ensure Firebase credentials are in place")
        print("  3. Start server: python app.py")
        print("  4. Test server: python test_server.py")
    else:
        print_header("Setup Incomplete")
        print("\n⚠️  Some setup steps failed or were skipped")
        print("   Please review the messages above and resolve issues")
        print("   before starting the server.")
    
    print("\n" + "="*60 + "\n")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n⚠️  Setup cancelled by user")
        sys.exit(1)
