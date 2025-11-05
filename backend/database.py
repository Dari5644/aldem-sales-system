import json
import os
from datetime import datetime
from pathlib import Path
import uuid

DB_DIR = Path(__file__).parent / "database"
DB_DIR.mkdir(exist_ok=True)

USERS_FILE = DB_DIR / "users.json"
CODES_FILE = DB_DIR / "codes.json"
TICKETS_FILE = DB_DIR / "tickets.json"

# Initialize files if they don't exist
for file in [USERS_FILE, CODES_FILE, TICKETS_FILE]:
    if not file.exists():
        with open(file, 'w', encoding='utf-8') as f:
            json.dump([], f, ensure_ascii=False, indent=2)

def read_file(file_path):
    """قراءة ملف JSON"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return []

def write_file(file_path, data):
    """كتابة بيانات إلى ملف JSON"""
    with open(file_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

class Database:
    @staticmethod
    def get_users():
        return read_file(USERS_FILE)
    
    @staticmethod
    def save_users(users):
        write_file(USERS_FILE, users)
    
    @staticmethod
    def find_user(query):
        users = Database.get_users()
        for user in users:
            match = True
            for key, value in query.items():
                if key not in user or user[key] != value:
                    match = False
                    break
            if match:
                return user
        return None
    
    @staticmethod
    def add_user(user_data):
        users = Database.get_users()
        users.append(user_data)
        Database.save_users(users)
        return user_data
    
    @staticmethod
    def update_user(user_id, update_data):
        users = Database.get_users()
        for user in users:
            if user['id'] == user_id:
                user.update(update_data)
                Database.save_users(users)
                return user
        return None
    
    @staticmethod
    def delete_user(user_id):
        users = Database.get_users()
        users = [u for u in users if u['id'] != user_id]
        Database.save_users(users)
        return True
    
    # Codes
    @staticmethod
    def get_codes(query=None):
        codes = read_file(CODES_FILE)
        if not query:
            return codes
        
        filtered = []
        for code in codes:
            match = True
            for key, value in query.items():
                if key not in code or code[key] != value:
                    match = False
                    break
            if match:
                filtered.append(code)
        return filtered
    
    @staticmethod
    def add_code(code_data):
        codes = read_file(CODES_FILE)
        codes.append(code_data)
        write_file(CODES_FILE, codes)
        return code_data
    
    @staticmethod
    def delete_code(code_id):
        codes = read_file(CODES_FILE)
        codes = [c for c in codes if c['id'] != code_id]
        write_file(CODES_FILE, codes)
        return True
    
    @staticmethod
    def delete_codes_by_user(user_id):
        codes = read_file(CODES_FILE)
        codes = [c for c in codes if c.get('added_by') != user_id]
        write_file(CODES_FILE, codes)
        return True
    
    # Tickets
    @staticmethod
    def get_tickets(query=None):
        tickets = read_file(TICKETS_FILE)
        if not query:
            return tickets
        
        filtered = []
        for ticket in tickets:
            match = True
            for key, value in query.items():
                if key not in ticket or ticket[key] != value:
                    match = False
                    break
            if match:
                filtered.append(ticket)
        return filtered
    
    @staticmethod
    def find_ticket(ticket_id):
        tickets = read_file(TICKETS_FILE)
        for ticket in tickets:
            if ticket['id'] == ticket_id:
                return ticket
        return None
    
    @staticmethod
    def add_ticket(ticket_data):
        tickets = read_file(TICKETS_FILE)
        tickets.append(ticket_data)
        write_file(TICKETS_FILE, tickets)
        return ticket_data
    
    @staticmethod
    def update_ticket(ticket_id, update_data):
        tickets = read_file(TICKETS_FILE)
        for ticket in tickets:
            if ticket['id'] == ticket_id:
                ticket.update(update_data)
                write_file(TICKETS_FILE, tickets)
                return ticket
        return None
    
    @staticmethod
    def add_message_to_ticket(ticket_id, message_data):
        tickets = read_file(TICKETS_FILE)
        for ticket in tickets:
            if ticket['id'] == ticket_id:
                if 'messages' not in ticket:
                    ticket['messages'] = []
                ticket['messages'].append(message_data)
                write_file(TICKETS_FILE, tickets)
                return ticket
        return None
    
    @staticmethod
    def delete_ticket(ticket_id):
        tickets = read_file(TICKETS_FILE)
        tickets = [t for t in tickets if t['id'] != ticket_id]
        write_file(TICKETS_FILE, tickets)
        return True
    
    @staticmethod
    def delete_tickets_by_user(user_id):
        tickets = read_file(TICKETS_FILE)
        tickets = [t for t in tickets if t.get('user_id') != user_id]
        write_file(TICKETS_FILE, tickets)
        return True
