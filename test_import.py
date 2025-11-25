import convex
print(f"convex package: {convex}")
print(f"dir(convex): {dir(convex)}")
try:
    from convex.client import ConvexClient
    print("convex.client.ConvexClient found")
except ImportError as e:
    print(f"convex.client.ConvexClient NOT found: {e}")

try:
    from convex import ConvexClient
    print("convex.ConvexClient found")
except ImportError as e:
    print(f"convex.ConvexClient NOT found: {e}")
