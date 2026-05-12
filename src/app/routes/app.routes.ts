import { Routes } from '@angular/router';
import { adminGuard } from '../guards/admin.guard';
import { authGuard } from '../guards/auth.guard';
import { guestGuard } from '../guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'Starlfinx Products',
    loadComponent: () =>
      import('../pages/product-list/product-list.page').then((component) => component.ProductListPageComponent),
  },
  {
    path: 'products',
    pathMatch: 'full',
    redirectTo: '',
  },
  {
    path: 'product/:id',
    title: 'Product Details',
    loadComponent: () =>
      import('../pages/product-detail/product-detail.page').then((component) => component.ProductDetailPageComponent),
  },
  {
    path: 'cart',
    title: 'Shopping Cart',
    loadComponent: () => import('../pages/cart/cart.page').then((component) => component.CartPageComponent),
  },
  {
    path: 'checkout',
    title: 'Checkout',
    canActivate: [authGuard],
    loadComponent: () => import('../pages/checkout/checkout.page').then((component) => component.CheckoutPageComponent),
  },
  {
    path: 'login',
    title: 'Login',
    canActivate: [guestGuard],
    loadComponent: () => import('../pages/login/login.page').then((component) => component.LoginPageComponent),
  },
  {
    path: 'signup',
    title: 'Signup',
    canActivate: [guestGuard],
    loadComponent: () => import('../pages/signup/signup.page').then((component) => component.SignupPageComponent),
  },
  {
    path: 'admin/products',
    title: 'Product Management',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('../pages/product-admin/product-admin.page').then((component) => component.ProductAdminPageComponent),
  },
  {
    path: 'admin/products/new',
    title: 'Create Product',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('../pages/product-form/product-form.page').then((component) => component.ProductFormPageComponent),
  },
  {
    path: 'admin/products/:id/edit',
    title: 'Edit Product',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('../pages/product-form/product-form.page').then((component) => component.ProductFormPageComponent),
  },
  {
    path: 'orders/success/:id',
    title: 'Order Placed',
    canActivate: [authGuard],
    loadComponent: () =>
      import('../pages/order-success/order-success.page').then((component) => component.OrderSuccessPageComponent),
  },
  {
    path: '**',
    title: 'Page Not Found',
    loadComponent: () => import('../pages/not-found/not-found.page').then((component) => component.NotFoundPageComponent),
  },
];
