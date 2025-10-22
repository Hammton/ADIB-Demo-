import os
import requests
import base64
import json
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

CONFLUENCE_URL = os.getenv("CONFLUENCE_URL")
CONFLUENCE_USER_EMAIL = os.getenv("CONFLUENCE_USER_EMAIL")
CONFLUENCE_API_TOKEN = os.getenv("CONFLUENCE_API_TOKEN")
CONFLUENCE_SPACE_KEY = os.getenv("CONFLUENCE_SPACE_KEY")
CONFLUENCE_PARENT_PAGE_ID = os.getenv("CONFLUENCE_PARENT_PAGE_ID")

if not all([CONFLUENCE_URL, CONFLUENCE_USER_EMAIL, CONFLUENCE_API_TOKEN, CONFLUENCE_SPACE_KEY, CONFLUENCE_PARENT_PAGE_ID]):
    print("Error: Please set all required environment variables for Confluence (CONFLUENCE_URL, CONFLUENCE_USER_EMAIL, CONFLUENCE_API_TOKEN, CONFLUENCE_SPACE_KEY, CONFLUENCE_PARENT_PAGE_ID).")
    exit(1)

ABACUS_TOKEN_URL = os.getenv("ABACUS_TOKEN_URL", "https://arqitek-ae.avolutionsoftware.com/api/Token")
ABACUS_USERNAME = os.getenv("ABACUS_USERNAME", "user.02")
ABACUS_PASSWORD = os.getenv("ABACUS_PASSWORD", "dq@engineering")
ABACUS_API_BASE_URL = os.getenv("ABACUS_API_BASE_URL", "https://arqitek-ae.avolutionsoftware.com/api") 

if not all([ABACUS_TOKEN_URL, ABACUS_USERNAME, ABACUS_PASSWORD, ABACUS_API_BASE_URL]):
    print("Error: Please set all required environment variables for Abacus (ABACUS_TOKEN_URL, ABACUS_USERNAME, ABACUS_PASSWORD, ABACUS_API_BASE_URL).")
    exit(1)


def get_abacus_access_token(token_url, username, password):
    """
    Obtains an access token from the Abacus API.
    """
    headers = {
        "Content-Type": "application/x-www-form-urlencoded"
    }
    data = {
        "grant_type": "password",
        "username": username,
        "password": password
    }

    print(f"\nAttempting to get Abacus access token from: {token_url}")
    try:
        response = requests.post(token_url, headers=headers, data=data)
        response.raise_for_status()  # Raise an HTTPError for bad responses (4xx or 5xx)

        token_data = response.json()
        access_token = token_data.get("access_token")
        if access_token:
            print("Successfully obtained Abacus access token.")
            return access_token
        else:
            print(f"Error: 'access_token' not found in Abacus response. Response: {token_data}")
            return None

    except requests.exceptions.HTTPError as errh:
        print(f"Abacus Token HTTP Error: {errh.response.status_code} - {errh.response.text}")
        return None
    except requests.exceptions.RequestException as err:
        print(f"Abacus Token Request Error: {err}")
        return None

def fetch_abacus_sample_data(abacus_base_url, abacus_token, catalogue_example_eeid, components_example_eeids):
    """
    Fetches sample data from the Abacus API using the specific EEIDs from your Postman collection:
    1. Gets elements from a specific catalogue EEID.
    2. Fetches full properties for a specific set of component EEIDs.
    """
    headers = {
        "Authorization": f"Bearer {abacus_token}",
        "Accept": "application/json"
    }
    
    print(f"\nStep 1: Fetching elements from example catalogue EEID {catalogue_example_eeid}...")
    catalogue_elements_url = f"{abacus_base_url}/Catalogues({catalogue_example_eeid})?$expand=Elements"
    try:
        response = requests.get(catalogue_elements_url, headers=headers)
        response.raise_for_status()
        catalogue_detail = response.json()
        elements = catalogue_detail.get("Elements", [])

        if not elements:
            print(f"No elements found in example catalogue EEID {catalogue_example_eeid}.")
            pass
        else:
            print(f"Found {len(elements)} elements in example catalogue.")

    except requests.exceptions.RequestException as e:
        print(f"Error fetching example catalogue elements: {e}")
        return None # Critical error, cannot proceed

    print(f"\nStep 2: Fetching detailed properties for specific example components: {', '.join(map(str, components_example_eeids))}...")
    eeid_filter = " or ".join([f"EEID eq {eeid}" for eeid in components_example_eeids])
    components_url = f"{abacus_base_url}/Components?$filter={eeid_filter}&$expand=Properties"
    
    try:
        response = requests.get(components_url, headers=headers)
        response.raise_for_status()
        detailed_components = response.json().get("value", [])

        if not detailed_components:
            print("No detailed components found for the specified example EEIDs.")
            return [] # Return empty list if no components found
        
        extracted_components_info = []
        for component in detailed_components:
            component_info = {
                "EEID": component.get("EEID"),
                "Name": component.get("Name", "N/A"),
                "Description": component.get("Description", "N/A"),
                "ComponentTypeName": component.get("ComponentTypeName", "N/A"),
                "Properties": [] # To store list of {Name, Value} pairs
            }
            for prop in component.get("Properties", []):
                prop_name = prop.get("Name", "N/A")
                prop_value = prop.get("Value", "N/A")
                component_info["Properties"].append({"Name": prop_name, "Value": prop_value})
            
            extracted_components_info.append(component_info)
        
        print("Successfully fetched and structured Abacus sample data.")
        return extracted_components_info

    except requests.exceptions.RequestException as e:
        print(f"Error fetching detailed component properties: {e}")
        return None
    except json.JSONDecodeError:
        print(f"Abacus Data JSON Decode Error: Could not decode JSON from response. Raw response: {response.text}")
        return None
    except Exception as e:
        print(f"An unexpected error occurred: {e}")
        return None

CONFLUENCE_TEMPLATE_HEADER = """<ac:structured-macro ac:name="info" ac:schema-version="1" ac:macro-id="info-macro-id"><ac:rich-text-body><p>This document contains sample data automatically synchronized from Abacus Cloud (PoC).</p></ac:rich-text-body></ac:structured-macro>"""
CONFLUENCE_TEMPLATE_COMPONENT_BLOCK = """
<hr/>
<h2>Component: {{COMPONENT_NAME}} (Type: {{COMPONENT_TYPE_NAME}})</h2>
<p><b>EEID:</b> {{COMPONENT_EEID}}</p>
<p><b>Description:</b> {{COMPONENT_DESCRIPTION}}</p>
<h3>Properties:</h3>
<ul>
{{PROPERTIES_LIST}}
</ul>
"""

if __name__ == "__main__":
    CATALOGUE_EXAMPLE_EEID = 7464850
    COMPONENTS_EXAMPLE_EEIDS = [3664084, 3664085, 3664086]

    abacus_token = get_abacus_access_token(ABACUS_TOKEN_URL, ABACUS_USERNAME, ABACUS_PASSWORD)

    if not abacus_token:
        print("Failed to get Abacus access token. Exiting.")
        exit(1)

    print(f"\n--- Attempting to fetch sample data from Abacus ---")
    abacus_sample_data = fetch_abacus_sample_data(ABACUS_API_BASE_URL, abacus_token, CATALOGUE_EXAMPLE_EEID, COMPONENTS_EXAMPLE_EEIDS)

    if abacus_sample_data is None: # Indicates a critical error during fetch
        print("Failed to fetch Abacus sample data due to an error. Exiting.")
        exit(1)
    
    if not abacus_sample_data: # Indicates no data was returned, but no critical error
        print("No sample data found for the specified EEIDs. Creating an empty placeholder page.")
        page_title = f"Abacus Sample Data PoC - No Data Found ({datetime.now().strftime('%Y-%m-%d %H:%M:%S')})"
        confluence_body_value = CONFLUENCE_TEMPLATE_HEADER + "<p>No data was returned from Abacus for the specified sample EEIDs.</p>"
    else:
        # Construct Confluence page content
        page_title = f"Abacus Sample Data PoC - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
        confluence_body_value = CONFLUENCE_TEMPLATE_HEADER
        
        for component in abacus_sample_data:
            properties_list_html = ""
            for prop in component["Properties"]:
                properties_list_html += f"<li><b>{prop['Name']}:</b> {prop['Value']}</li>\n"
            
            component_block = CONFLUENCE_TEMPLATE_COMPONENT_BLOCK.replace("{{COMPONENT_NAME}}", str(component.get("Name", "N/A")))
            component_block = component_block.replace("{{COMPONENT_TYPE_NAME}}", str(component.get("ComponentTypeName", "N/A")))
            component_block = component_block.replace("{{COMPONENT_EEID}}", str(component.get("EEID", "N/A")))
            component_block = component_block.replace("{{COMPONENT_DESCRIPTION}}", str(component.get("Description", "N/A")))
            component_block = component_block.replace("{{PROPERTIES_LIST}}", properties_list_html)
            
            confluence_body_value += component_block

        confluence_body_value += f"<hr/><p><em>Automatically generated from Abacus on {datetime.now().strftime('%b %d, %Y %H:%M')}</em></p>"

    # 3. --- Send to Confluence ---
    CONFLUENCE_API_ENDPOINT = f"{CONFLUENCE_URL}/rest/api/content"

    auth_string = f"{CONFLUENCE_USER_EMAIL}:{CONFLUENCE_API_TOKEN}"
    encoded_auth = base64.b64encode(auth_string.encode('utf-8')).decode('utf-8')
    confluence_headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": f"Basic {encoded_auth}"
    }

    confluence_payload = {
        "type": "page",
        "title": page_title, 
        "space": {
            "key": CONFLUENCE_SPACE_KEY
        },
        "ancestors": [
            {
                "id": CONFLUENCE_PARENT_PAGE_ID
            }
        ],
        "body": {
            "storage": {
                "value": confluence_body_value,
                "representation": "storage"
            }
        }
    }

    print(f"\nAttempting to create Confluence page: {page_title} in space: {CONFLUENCE_SPACE_KEY}")
    try:
        response = requests.post(CONFLUENCE_API_ENDPOINT, headers=confluence_headers, data=json.dumps(confluence_payload))
        response.raise_for_status()

        response_json = response.json()
        print("\n--- Confluence Page Creation Successful ---")
        print(f"Status Code: {response.status_code}")
        print(f"New Page ID: {response_json.get('id')}")
        print(f"New Page Title: {response_json.get('title')}")
        print(f"View at: {CONFLUENCE_URL}{response_json.get('_links', {}).get('webui')}")

    except requests.exceptions.HTTPError as errh:
        print(f"\n--- Confluence HTTP Error ---")
        print(f"Status Code: {errh.response.status_code}")
        print(f"Response Body: {errh.response.text}")
        print(f"Error: {errh}")
    except requests.exceptions.RequestException as err:
        print(f"\n--- Confluence Request Error ---")
        print(f"Error: {err}")
    except json.JSONDecodeError:
        print(f"\n--- Confluence JSON Decode Error ---")
        print(f"Could not decode JSON from response. Raw response: {response.text}")