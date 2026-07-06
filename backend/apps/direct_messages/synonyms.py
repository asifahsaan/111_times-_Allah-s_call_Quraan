"""
Synonym expansion so users can search in everyday words (English, Roman Urdu,
Arabic terms) and still reach the right curated topics.

Example: "namaz" or "salah" matches content tagged `worship`; "parents" or
"wife" reaches `family`/`relationships`.
"""

SYNONYMS: dict[str, list[str]] = {
    # Worship / prayer
    "namaz": ["worship", "prayer", "taqwa"],
    "salah": ["worship", "prayer", "taqwa"],
    "salat": ["worship", "prayer", "taqwa"],
    "prayer": ["worship"],
    "pray": ["worship"],
    "ibadat": ["worship"],
    "ibadah": ["worship"],
    "roza": ["fasting", "worship"],
    "fast": ["fasting"],
    "ramadan": ["fasting", "worship"],
    "ramzan": ["fasting", "worship"],
    # Family / relationships
    "parents": ["family", "relationships"],
    "mother": ["family", "relationships"],
    "father": ["family", "relationships"],
    "walidain": ["family", "relationships"],
    "wife": ["family", "relationships"],
    "husband": ["family", "relationships"],
    "marriage": ["family", "relationships"],
    "shadi": ["family", "relationships"],
    "nikah": ["family", "relationships"],
    "divorce": ["family", "relationships"],
    "talaq": ["family", "relationships"],
    "rishtedar": ["family", "relationships"],
    "kinship": ["family"],
    # Speech
    "tongue": ["speech"],
    "zubaan": ["speech"],
    "zuban": ["speech"],
    "gossip": ["gheebat", "speech", "suspicion"],
    "backbiting": ["gheebat", "speech"],
    "gheebat": ["speech", "suspicion"],
    "lying": ["truth", "speech"],
    "lies": ["truth", "speech"],
    "jhoot": ["truth", "speech"],
    "mockery": ["respect", "speech"],
    "bullying": ["respect", "speech", "community"],
    "rumor": ["news", "verification"],
    "rumors": ["news", "verification"],
    "fake": ["news", "verification"],
    "whatsapp": ["news", "verification"],
    # Justice / business
    "insaf": ["justice"],
    "fairness": ["justice"],
    "business": ["justice", "ethics", "work"],
    "money": ["business", "ethics"],
    "trade": ["business", "ethics"],
    "karobar": ["business", "ethics"],
    "job": ["work", "purpose"],
    "kaam": ["work", "purpose"],
    # Heart / character
    "anger": ["character", "heart"],
    "gussa": ["character", "heart"],
    "pride": ["equality", "character"],
    "takabbur": ["equality", "character"],
    "racism": ["equality", "respect"],
    "arrogance": ["equality", "character"],
    "repentance": ["tawbah", "heart"],
    "tawba": ["tawbah"],
    "forgiveness": ["tawbah", "heart"],
    "maafi": ["tawbah", "heart"],
    "death": ["akhirah", "accountability"],
    "maut": ["akhirah", "accountability"],
    "akhirat": ["akhirah", "accountability"],
    "hereafter": ["akhirah", "accountability"],
    "purpose": ["akhirah", "worship"],
    "maqsad": ["purpose", "akhirah"],
    "shukar": ["gratitude", "heart"],
    "thankful": ["gratitude"],
    "sabr": ["character", "heart"],
    "patience": ["character", "heart"],
    "piety": ["taqwa"],
    "fear": ["taqwa", "accountability"],
    "discipline": ["taqwa", "character"],
    "suspicion": ["gheebat", "relationships"],
    "badgumani": ["suspicion", "gheebat"],
    "obedience": ["faith", "leadership"],
}


def expand_terms(words: list[str]) -> list[str]:
    """Return the original words plus any synonym topic terms."""
    expanded = list(words)
    for word in words:
        expanded.extend(SYNONYMS.get(word, []))
    # de-dupe, preserve order
    seen: set[str] = set()
    return [w for w in expanded if not (w in seen or seen.add(w))]
