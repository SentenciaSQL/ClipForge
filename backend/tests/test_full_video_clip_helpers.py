"""Helpers for ready-clip / full-video edit-only import."""

from app.media.aspect import nearest_aspect_key
from app.services.full_video_clip import normalize_audio_mode


def test_normalize_audio_mode_defaults_to_preserve():
    assert normalize_audio_mode(None) == "preserve"
    assert normalize_audio_mode("") == "preserve"
    assert normalize_audio_mode("PRESERVE") == "preserve"
    assert normalize_audio_mode("replace") == "replace"
    assert normalize_audio_mode("weird") == "preserve"


def test_nearest_aspect_key_for_common_frames():
    assert nearest_aspect_key(1080, 1920) == "9:16"
    assert nearest_aspect_key(1920, 1080) == "16:9"
    assert nearest_aspect_key(1080, 1080) == "1:1"
    assert nearest_aspect_key(1080, 1350) == "4:5"


def test_nearest_aspect_key_falls_back_custom_or_default():
    assert nearest_aspect_key(None, None) == "9:16"
    assert nearest_aspect_key(1000, 333) == "custom"
