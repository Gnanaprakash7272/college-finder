"""
Tests for college and admin endpoints.
"""

from tests.conftest import *
from app.models.college import College
from app.models.branch import Branch


class TestCollegeEndpoints:
    """Test college listing and search."""

    def test_list_colleges_empty(self, client):
        """Test listing colleges when none exist."""
        response = client.get("/api/v1/colleges")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 0
        assert data["colleges"] == []

    def test_list_colleges_with_data(self, client, db_session):
        """Test listing colleges with data."""
        college = College(name="Test College", code="TC001", city="Chennai")
        db_session.add(college)
        db_session.commit()

        response = client.get("/api/v1/colleges")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 1
        assert data["colleges"][0]["name"] == "Test College"

    def test_search_colleges_by_name(self, client, db_session):
        """Test searching colleges by name."""
        db_session.add(College(name="Anna University", code="AU"))
        db_session.add(College(name="IIT Madras", code="IITM"))
        db_session.commit()

        response = client.get("/api/v1/colleges?name=Anna")
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 1
        assert "Anna" in data["colleges"][0]["name"]

    def test_get_college_not_found(self, client):
        """Test getting a non-existent college."""
        response = client.get("/api/v1/colleges/999")
        assert response.status_code == 404


class TestAdminEndpoints:
    """Test admin CRUD operations."""

    def test_admin_create_college(self, client, admin_auth_headers):
        """Test creating a college as admin."""
        response = client.post(
            "/api/v1/admin/colleges",
            headers=admin_auth_headers,
            json={"name": "New College", "code": "NC001", "city": "Chennai"},
        )
        assert response.status_code == 201
        assert response.json()["name"] == "New College"

    def test_non_admin_cannot_create_college(self, client, auth_headers):
        """Test that non-admin users can't create colleges."""
        response = client.post(
            "/api/v1/admin/colleges",
            headers=auth_headers,
            json={"name": "Unauthorized", "code": "U001"},
        )
        assert response.status_code == 403

    def test_admin_create_branch(self, client, admin_auth_headers):
        """Test creating a branch as admin."""
        response = client.post(
            "/api/v1/admin/branches",
            headers=admin_auth_headers,
            json={"name": "Computer Science", "code": "CS", "degree": "B.E."},
        )
        assert response.status_code == 201
        assert response.json()["name"] == "Computer Science"

    def test_unauthenticated_admin_access(self, client):
        """Test that unauthenticated users can't access admin endpoints."""
        response = client.post(
            "/api/v1/admin/colleges",
            json={"name": "No Auth", "code": "NA001"},
        )
        assert response.status_code == 401
