from datetime import datetime

from langchain_core.documents import Document


class InitDB:

    def seed_defaults(self):
        """Add initial DIY/pro safety docs with rich payload (metadata)."""
        now = datetime.utcnow().isoformat() + "Z"

        payloads = [
                (
                    "Basic electrical troubleshooting (safe):\n"
                    "1) Do NOT open the main panel. If you smell burning, feel heat at panel, or see scorch marks → stop and call a licensed electrician.\n"
                    "2) Check the fixture/device: try a known-good bulb/device; inspect for moisture near outlets/switches.\n"
                    "3) Check GFCI outlets: press RESET on any tripped GFCIs (often in bathrooms/kitchen/garage).\n"
                    "4) Check the breaker label at the panel door (no panel work): if a branch breaker handle is in the middle, turn it fully OFF, then ON once. If it trips immediately → call a pro.\n"
                    "5) If water is present near any electrical device, cut power to that circuit if you can do so safely without standing in water.\n"
                    "Red flags: hot smell, buzzing from panel, repeated tripping, scorch marks, melted plastic → pro only."
                ),
                (
                    "Emergency water leak / flooding quick response:\n"
                    "1) Shut off source: close the fixture valve (under sink/toilet). If unsure, turn OFF the main water shutoff (usually near the meter or where water enters the home).\n"
                    "2) Electricity safety: if water reaches outlets/appliances, avoid contact and do NOT touch the panel if you are wet or standing in water. If safe and dry, switch off the affected circuit.\n"
                    "3) Contain: use towels, buckets, or a wet/dry vacuum to control spread. Move electronics/furniture away.\n"
                    "4) Identify cause: loose P-trap/washer, supply hose burst, toilet fill valve, roof leak (rain), etc.\n"
                    "5) Dry: ventilate area; use fans/dehumidifier to reduce mold risk. Photograph damage for insurance.\n"
                    "Call a pro immediately if leak is from a main line, ceiling collapse risk, sewage backflow, or you cannot locate the shutoff."
                ),
        ]

        metadatas = [
                {
                    "id": "fix_electric_basic",
                    "title": "Basic electrical troubleshooting (safe-only steps)",
                    "type": "guide",
                    "trade": "electrical",
                    "difficulty": "easy",
                    "est_time_min": 15,
                    "tools": ["known-good bulb/device", "GFCI reset button"],
                    "safety": [
                        "Do not open main service panel.",
                        "Keep hands dry; avoid standing water.",
                        "If you smell burning or see heat/smoke, evacuate and call a pro."
                    ],
                    "red_flags": [
                        "Hot smell at panel", "Repeated breaker trip", "Scorch marks", "Water ingress"
                    ],
                    "tags": ["electricity", "troubleshoot", "gfci", "breaker"],
                    "updated_at": now,
                    "url": "local://knowledge/fix_electric_basic"
                },
                {
                    "id": "fix_water_flooding",
                    "title": "Emergency response: water leak / flooding",
                    "type": "guide",
                    "trade": "plumbing",
                    "difficulty": "easy",
                    "est_time_min": 20,
                    "tools": ["towels", "bucket", "wet/dry vacuum (optional)"],
                    "safety": [
                        "Avoid standing water near live outlets/appliances.",
                        "Turn off main water if source unknown."
                    ],
                    "red_flags": ["sewage", "ceiling sagging", "main line break"],
                    "tags": ["water", "leak", "flooding", "emergency"],
                    "updated_at": now,
                    "url": "local://knowledge/fix_water_flooding"
                }
        ]

        return payloads
