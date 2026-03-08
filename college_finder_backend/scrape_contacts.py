import os
import sys
import re
import requests
from bs4 import BeautifulSoup
from googlesearch import search
import time

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from app.db.session import SessionLocal
from app.models.college import College

# Common domains to ignore in search results
IGNORE_DOMAINS = [
    'wikipedia.org', 'shiksha.com', 'collegedunia.com', 
    'careers360.com', 'justdial.com', 'facebook.com', 
    'linkedin.com', 'youtube.com', 'tneaonline.org',
    'mapcarta.com', 'zollege.in', 'getmyuni.com', 'jdmagicbox.com'
]

def extract_contact_info(url):
    contact = {'phone': 'N/A', 'email': 'N/A'}
    try:
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        resp = requests.get(url, headers=headers, timeout=5)
        if resp.status_code == 200:
            html = resp.text
            soup = BeautifulSoup(html, 'html.parser')
            text = soup.get_text()
            
            # Find emails
            emails = re.findall(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+', text)
            if emails:
                # Filter out wix or placeholder emails
                valid_emails = [e for e in emails if not e.endswith(('wixsite.com', 'example.com', '.png', '.jpg'))]
                if valid_emails:
                    contact['email'] = valid_emails[0].lower()
            
            # Find phone numbers (simple heuristics for India / TN format)
            # Looks for like 044-23456789 or 9876543210
            phones = re.findall(r'(?:\+91|04\d)[\s\-]?\d{3,4}[\s\-]?\d{4,5}', text)
            if phones:
                contact['phone'] = phones[0].strip()
    except Exception as e:
        pass
    
    return contact

def run_scraper(limit=10):
    db = SessionLocal()
    
    # Get colleges that don't have websites or dummy ones
    colleges = db.query(College).filter((College.website == None) | (College.website == 'N/A') | (College.website == '')).limit(limit).all()
    
    print(f"Starting Scraper for {len(colleges)} colleges...")
    
    for c in colleges:
        print(f"--- Scraping for: {c.name} ({c.code}) ---")
        
        # 1. Search Google for official website
        query = f'"{c.name}" official website Tamil Nadu'
        official_url = None
        
        try:
            from fake_useragent import UserAgent
            ua = UserAgent()
            
            # 1. Try googlesearch library first
            results = list(search(f'"{c.name}" official site', num_results=5, lang="en"))
            for url in results:
                if not any(domain in url for domain in IGNORE_DOMAINS):
                    official_url = url
                    break
        except Exception as e:
            print(f"Google Search failed/blocked. Trying DuckDuckGo fallback...")
            
        # 2. If Google is blocking us, fallback to DuckDuckGo HTML scraping
        if not official_url:
            try:
                import urllib.parse
                ddg_url = f"https://html.duckduckgo.com/html/?q={urllib.parse.quote(query)}"
                headers = {'User-Agent': ua.random}
                res = requests.get(ddg_url, headers=headers, timeout=5)
                if res.status_code == 200:
                    soup = BeautifulSoup(res.text, 'html.parser')
                    for a in soup.select('.result__url'):
                        href = a.get('href', '')
                        if href.startswith('//duckduckgo.com/l/?uddg='):
                            actual_url = urllib.parse.unquote(href.split('uddg=')[1].split('&')[0])
                            if not any(domain in actual_url for domain in IGNORE_DOMAINS):
                                official_url = actual_url
                                break
                        elif href.startswith('http') and not any(domain in href for domain in IGNORE_DOMAINS):
                            official_url = href
                            break
            except Exception as e:
                print(f"DuckDuckGo fallback also failed.")
                
        if official_url:
            if not official_url.startswith('http'):
                official_url = 'http://' + official_url
            print(f"Found Website: {official_url}")
            c.website = official_url
            
            # 2. Visit the website and try to extract Phone & Email
            print("Extracting contacts from website...")
            contacts = extract_contact_info(official_url)
            
            if contacts['phone'] != 'N/A':
                c.phone = contacts['phone']
                print(f"Found Phone: {c.phone}")
            if contacts['email'] != 'N/A':
                c.email = contacts['email']
                print(f"Found Email: {c.email}")
                
            db.commit()
            print("Successfully updated database.\n")
        else:
            print("Could not find official website.\n")
            
        time.sleep(1) # Prevent being blocked
        
    db.close()
    print("Scraping Demo Finished!")

if __name__ == "__main__":
    # We scrape only 5 to prevent google from banning us during the session
    # You can change limit=500 to run for all colleges overnight!
    run_scraper(limit=None)
