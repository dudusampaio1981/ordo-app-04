#!/usr/bin/env python3
# Script to generate PNG icons — run after npm install if you want real icons
# For now, we use an SVG-based approach via the HTML
print("Icons: use any 192x192 and 512x512 PNG named icon-192.png and icon-512.png in /public")
print("You can generate them at: https://favicon.io or use the SVG below as source:")
print("""
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="80" fill="#0a0a0a"/>
  <text x="256" y="340" font-family="Georgia,serif" font-size="280" font-weight="900"
    fill="#E8C547" text-anchor="middle">o</text>
</svg>
""")
