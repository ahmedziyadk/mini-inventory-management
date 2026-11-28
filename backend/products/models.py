from django.db import models

# Create your models here.

class Product(models.Model):
   name=models.CharField(max_length=20)
   category=models.CharField(max_length=20)
   price=models.DecimalField(max_digits=10, decimal_places=2)
   quantity=models.PositiveIntegerField(default=0)

   def __str__(self):
      return self.name