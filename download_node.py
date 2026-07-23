import urllib.request
import zipfile
import os
import sys

node_url = "https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip"
zip_path = "node.zip"
extract_dir = "node-portable"

if not os.path.exists(extract_dir):
    print("Downloading Node.js portable...")
    urllib.request.urlretrieve(node_url, zip_path)
    print("Extracting...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_dir)
    print("Done extracting.")
    os.remove(zip_path)
else:
    print("Node portable already exists.")
