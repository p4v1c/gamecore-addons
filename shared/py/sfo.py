"""Minimal PARAM.SFO reader (title, serial, version, category)."""
import struct
from pathlib import Path


# A real one holds some sixty short values. Entries may all name the same bytes:
# 1500 of them made 3 GB out of a file of 1 MB.
_MAX_BYTES = 1024 * 1024
_MAX_KEYS = 256
_MAX_VALUE_BYTES = 64 * 1024


def parse(path: Path) -> dict:
    """Return the PARAM.SFO key/value table ({} on any error)."""
    try:
        with open(path, "rb") as f:
            d = f.read(_MAX_BYTES)
        magic, _ver, key_tbl, data_tbl, count = struct.unpack_from("<4sIIII", d, 0)
        if magic != b"\x00PSF" or count > _MAX_KEYS:
            return {}
        out = {}
        for i in range(count):
            key_off, fmt, length, _max, data_off = struct.unpack_from("<HHIII", d, 20 + i * 16)
            if length > _MAX_VALUE_BYTES:
                return {}
            key = d[key_tbl + key_off : d.index(b"\x00", key_tbl + key_off)].decode()
            raw = d[data_tbl + data_off : data_tbl + data_off + length]
            if fmt in (0x0204, 0x0004):  # utf8 / non-terminated utf8
                out[key] = raw.rstrip(b"\x00").decode("utf-8", "replace")
            else:  # 0x0404 — uint32
                out[key] = struct.unpack("<I", raw[:4])[0]
        return out
    except Exception:
        return {}
