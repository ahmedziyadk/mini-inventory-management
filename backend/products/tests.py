
from django.contrib.auth import get_user_model
from django.urls import reverse

from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

from .models import Product


class ProductAPITests(APITestCase):

    def setUp(self):
        self.user = get_user_model().objects.create_user(
    username="testuser",
    password="TestPassword123!",
    is_staff=True
)

        self.token = Token.objects.create(user=self.user)

        self.product = Product.objects.create(
            name="Laptop",
            category="Electronics",
            price="45000.00",
            quantity=10
        )

        self.list_url = reverse("product-list")
        self.detail_url = reverse(
            "product-detail",
            args=[self.product.id]
        )

    def authenticate(self):
        self.client.credentials(
            HTTP_AUTHORIZATION=f"Token {self.token.key}"
        )

    def test_unauthorized_access(self):
        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_login(self):
        response = self.client.post(
            "/api/login/",
            {
                "username": "testuser",
                "password": "TestPassword123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )
        self.assertEqual(
            response.data["token"],
            self.token.key
        )

    def test_get_products(self):
        self.authenticate()

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )
        self.assertEqual(len(response.data), 1)

    def test_add_product(self):
        self.authenticate()

        response = self.client.post(
            self.list_url,
            {
                "name": "Keyboard",
                "category": "Electronics",
                "price": "1200.00",
                "quantity": 15
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )
        self.assertEqual(Product.objects.count(), 2)

    def test_update_product(self):
        self.authenticate()

        response = self.client.put(
            self.detail_url,
            {
                "name": "Laptop",
                "category": "Electronics",
                "price": "42000.00",
                "quantity": 8
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.product.refresh_from_db()
        self.assertEqual(self.product.quantity, 8)

    def test_delete_product(self):
        self.authenticate()

        response = self.client.delete(self.detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )
        self.assertEqual(Product.objects.count(), 0)




    def test_logout_revokes_token(self):
        self.authenticate()

        response = self.client.post(
            reverse("logout")
        )

        self.assertEqual(response.status_code, 204)

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, 401)

    def test_non_staff_cannot_access_products(self):
        regular_user = get_user_model().objects.create_user(
            username="regularuser",
            password="TestPassword123!"
        )

        regular_token = Token.objects.create(
            user=regular_user
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Token {regular_token.key}"
        )

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, 403)
