# 🚀 Deployment Checklist - LOOTBOX Shopify Integration

## ✅ Pre-Deployment Checklist

### 1. Environment Variables Setup
- [✅] Create `.env.local` file from `shopify-config.example`
- [✅] Add your Shopify store domain
- [✅] Add your Shopify Storefront API access token
- [✅] Verify API version (default: 2025-01)

### 2. Shopify Store Configuration
- [✅] Ensure your Shopify store is active
- [✅] Verify Storefront API is enabled
- [✅] Create a product with handle `lootbox-supplement`
- [✅] Add product images, variants, and pricing
- [✅] Test the Storefront API in Shopify GraphiQL

### 3. Code Verification
- [ ] All Shopify hooks are properly imported
- [ ] ShopifyAppProvider wraps the app in layout.tsx
- [ ] Product page uses Shopify hooks
- [ ] Navigation shows cart indicator
- [ ] No console errors in development

## 🔧 Environment Variables

Create `.env.local` in your project root:

```env
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN=your_access_token_here
NEXT_PUBLIC_SHOPIFY_API_VERSION=2025-01
```

## 🛒 Shopify Product Setup

### Required Product Structure
- **Handle**: `lootbox-supplement`
- **Title**: Your LOOTBOX product name
- **Description**: Product description
- **Images**: At least one product image
- **Variants**: Product variants (size, flavor, etc.)
- **Pricing**: Set your desired price
- **Inventory**: Ensure variants are available for sale

### Product Handle Mapping
The integration looks for a product with the handle `lootbox-supplement`. If you want to use a different handle:

1. Update the product page:
   ```tsx
   const { product } = useProduct('your-actual-handle')
   ```

2. Or create an alias in your Shopify store

## 🚀 Vercel Deployment

### 1. Environment Variables in Vercel
- Go to your Vercel project dashboard
- Navigate to Settings > Environment Variables
- Add the same variables from `.env.local`
- Ensure they're prefixed with `NEXT_PUBLIC_`

### 2. Build and Deploy
```bash
# Test build locally
npm run build

# Deploy to Vercel
vercel --prod
```

### 3. Post-Deployment Verification
- [ ] Check Vercel deployment logs for errors
- [ ] Verify environment variables are loaded
- [ ] Test product page loads without errors
- [ ] Test cart functionality
- [ ] Verify checkout redirects to Shopify

## 🧪 Testing Checklist

### Development Testing
- [ ] Product loads from Shopify API
- [ ] Cart functionality works
- [ ] Add to cart button functions
- [ ] Cart count updates in navigation
- [ ] Checkout redirects properly

### Production Testing
- [ ] Same functionality in deployed version
- [ ] No CORS errors
- [ ] API calls succeed
- [ ] Cart persists across page refreshes

## 🚨 Common Issues & Solutions

### 1. "Missing Shopify configuration" Error
- Check environment variables are set
- Verify variable names match exactly
- Restart development server after changes

### 2. Product Not Found Error
- Verify product handle exists in Shopify
- Check product is published and available
- Verify Storefront API permissions

### 3. Cart Not Working
- Check browser console for errors
- Verify cart mutations are working
- Check Shopify app permissions

### 4. CORS Issues
- Storefront API should work without CORS
- Check if using correct API endpoint
- Verify store domain format

## 📱 Mobile Testing

- [ ] Product page responsive on mobile
- [ ] Cart functionality works on mobile
- [ ] Navigation cart indicator visible
- [ ] Touch interactions work properly

## 🔒 Security Considerations

- [ ] Storefront API token is read-only
- [ ] No sensitive data exposed to client
- [ ] Environment variables properly secured
- [ ] API rate limiting considered

## 📊 Analytics & Monitoring

- [ ] Set up error monitoring (e.g., Sentry)
- [ ] Monitor API response times
- [ ] Track cart abandonment rates
- [ ] Monitor checkout completion rates

## 🎯 Success Metrics

After deployment, verify:
- [ ] Product page loads in <3 seconds
- [ ] Cart operations complete in <2 seconds
- [ ] No JavaScript errors in console
- [ ] Checkout flow completes successfully
- [ ] Mobile experience is smooth

## 🆘 Support Resources

- [Shopify Storefront API Docs](https://shopify.dev/docs/storefront-api)
- [Shopify GraphiQL Explorer](https://shopify.dev/graphiql/storefront)
- [Vercel Deployment Docs](https://vercel.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)

---

**Ready for deployment when all checkboxes are completed! 🚀**
