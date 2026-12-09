# FarmGuard ML Inference Service — conftest.py
# Makes ml_service/ the sys.path root for all test imports.
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
