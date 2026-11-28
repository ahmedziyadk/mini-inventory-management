
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import Product


class ProductAPITests(APITestCase):

    def setUp(self):
        self.product = Product.objects.create(
            name="Laptop",
            category="Electronics",
            price="45000.00",
            quantity=10
        )

        self.url = reverse("product-list")

    def test_get_products(self):
        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )
        self.assertEqual(len(response.data), 1)

    def test_add_product(self):
        data = {
            "name": "Keyboard",
            "category": "Electronics",
            "price": "1200.00",
            "quantity": 15
        }

        response = self.client.post(
            self.url, data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )
        self.assertEqual(Product.objects.count(), 2)

    def test_update_product(self):
        url = reverse(
            "product-detail",
            args=[self.product.id]
        )

        data = {
            "name": "Laptop",
            "category": "Electronics",
            "price": "42000.00",
            "quantity": 8
        }

        response = self.client.put(
            url, data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.product.refresh_from_db()
        self.assertEqual(self.product.quantity, 8)

    def test_delete_product(self):
        url = reverse(
            "product-detail",
            args=[self.product.id]
        )

        response = self.client.delete(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )
        self.assertEqual(Product.objects.count(), 0)
