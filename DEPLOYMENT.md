# Deployment Guide

## Vercel Deployment

### Prerequisites
- GitHub account
- Vercel account (free tier available)

### Steps

1. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Next.js

3. **Configure Environment Variables**
   In Vercel dashboard → Settings → Environment Variables:
   ```
   NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
   GOOGLE_VERIFICATION=your-code (optional)
   NEXT_PUBLIC_GA_ID=your-id (optional)
   ```

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live!

### Custom Domain
1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

## Environment Variables

### Required
- `NEXT_PUBLIC_APP_URL` - Your production URL

### Optional
- `GOOGLE_VERIFICATION` - For Google Search Console
- `NEXT_PUBLIC_GA_ID` - For Google Analytics
- `NEXTAUTH_URL` - For authentication (if enabled)
- `NEXTAUTH_SECRET` - For authentication (if enabled)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - For payments (if enabled)
- `STRIPE_SECRET_KEY` - For payments (if enabled)

## Build Configuration

Vercel automatically detects Next.js and uses:
- Build Command: `next build`
- Output Directory: `.next`
- Install Command: `npm install`

## Troubleshooting

### Build Fails
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Verify environment variables are set

### Runtime Errors
- Check function logs in Vercel dashboard
- Verify environment variables
- Check browser console for client-side errors

## Performance Optimization

- Enable Vercel Analytics (optional)
- Use Edge Functions for API routes (if needed)
- Optimize images with Next.js Image component
- Enable compression in Vercel settings

