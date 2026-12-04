import math
from typing import Sequence, TypeVar

T = TypeVar("T")


def paginated(
    items: Sequence[T],
    total: int,
    page: int,
    limit: int,
) -> dict:
    return {
        "items": list(items),
        "total": total,
        "page": page,
        "limit": limit,
        "pages": math.ceil(total / limit) if limit else 0,
    }
