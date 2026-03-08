import re
import requests
from bs4 import BeautifulSoup
from googlesearch import search
from app.models.college import College
from sqlalchemy.orm import Session
from fake_useragent import UserAgent

IGNORE_DOMAINS = [
    'wikipedia.org', 'shiksha.com', 'collegedunia.com', 
    'careers360.com', 'justdial.com', 'facebook.com', 
    'linkedin.com', 'youtube.com', 'tneaonline.org',
    'mapcarta.com', 'zollege.in', 'getmyuni.com', 'jdmagicbox.com',
    'annauniv.edu' # Often the general campus shows up instead of the specific affiliated college
]

def extract_contact_info(url):
    contact = {'phone': 'N/A', 'email': 'N/A'}
    try:
        ua = UserAgent()
        headers = {'User-Agent': ua.random}
        resp = requests.get(url, headers=headers, timeout=5)
        if resp.status_code == 200:
            html = resp.text
            soup = BeautifulSoup(html, 'html.parser')
            text = soup.get_text()
            
            emails = re.findall(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+', text)
            if emails:
                valid_emails = [e for e in emails if not e.endswith(('wixsite.com', 'example.com', '.png', '.jpg'))]
                if valid_emails:
                    contact['email'] = valid_emails[0].lower()
            
            phones = re.findall(r'(?:\+91|04\d)[\s\-]?\d{3,4}[\s\-]?\d{4,5}', text)
            if phones:
                contact['phone'] = phones[0].strip()
    except Exception:
        pass
    
    return contact

def fetch_and_update_college_google(db: Session, college: College):
    query = f'{college.name} official website Tamil Nadu'
    official_url = None
    
    try:
        # 1. Try googlesearch library first
        results = list(search(f'"{college.name}" official site', num_results=5, lang="en"))
        for url in results:
            if not any(domain in url for domain in IGNORE_DOMAINS):
                official_url = url
                break
    except Exception as e:
        print(f"Google Search failed/blocked: {e}. Trying DuckDuckGo fallback...")
        
    # 2. If Google is blocking us (429 Too Many Requests), fallback to DuckDuckGo HTML scraping
    if not official_url:
        try:
            ua = UserAgent()
            ddg_url = f"https://html.duckduckgo.com/html/?q={requests.utils.quote(query)}"
            headers = {'User-Agent': ua.random}
            res = requests.get(ddg_url, headers=headers, timeout=5)
            if res.status_code == 200:
                soup = BeautifulSoup(res.text, 'html.parser')
                for a in soup.select('.result__url'):
                    href = a.get('href', '')
                    if href.startswith('//duckduckgo.com/l/?uddg='):
                        # Extract actual URL from DuckDuckGo redirect link
                        actual_url = requests.utils.unquote(href.split('uddg=')[1].split('&')[0])
                        if not any(domain in actual_url for domain in IGNORE_DOMAINS):
                            official_url = actual_url
                            break
                    elif href.startswith('http') and not any(domain in href for domain in IGNORE_DOMAINS):
                        official_url = href
                        break
        except Exception as e:
            print(f"DuckDuckGo fallback also failed: {e}")
            return college
            
    if official_url:
        # Ensure url starts with scheme
        if not official_url.startswith('http'):
            official_url = 'http://' + official_url
            
        college.website = official_url
        contacts = extract_contact_info(official_url)
        
        if contacts['phone'] != 'N/A':
            college.phone = contacts['phone']
        if contacts['email'] != 'N/A':
            college.email = contacts['email']
            
        print(f"JIT Scraped Data for {college.name}: {college.website}, {college.phone}, {college.email}")
        db.commit()
        db.refresh(college)
        
    return college
