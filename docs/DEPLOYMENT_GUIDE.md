# ADIB Co-Pilot Deployment Guide

## 🚀 Deploying to GitHub and Vercel

This guide will walk you through deploying your ADIB Enterprise Architecture Analytics Platform to production.

---

## Prerequisites

### Required Accounts:
- ✅ GitHub account
- ✅ Vercel account (sign up at https://vercel.com)

### Required Credentials:
- ✅ ABACUS API credentials (Username, Password, Base URL)
- ✅ Thesys API Key
- ✅ (Optional) EXA API Key for web search

---

## Step 1: Prepare for Deployment

### 1.1 Verify .gitignore

Make sure sensitive files are not committed:

```bash
# Check .gitignore includes:
.env.local
.env
node_modules/
.next/
```

### 1.2 Create Production Environment Variables Template

Your `.env.example` should contain:

```env
# ABACUS API Configuration
ABACUS_API_BASE_URL=https://your-abacus-instance.com/api
ABACUS_API_USERNAME=your_username
ABACUS_API_PASSWORD=your_password

# Thesys AI Configuration
THESYS_API_KEY=sk-th-your-api-key

# Optional: EXA Search API
EXA_API_KEY=your_exa_key
```

---

## Step 2: Push to GitHub

### 2.1 Initialize Git (if not already done)

```bash
git init
git add .
git commit -m "Initial commit: ADIB Co-Pilot Enterprise Architecture Analytics Platform"
```

### 2.2 Create GitHub Repository

1. Go to https://github.com/new
2. Create a new repository (e.g., "adib-copilot" or "adib-architecture-analytics")
3. Choose **Private** (recommended for enterprise applications)
4. Don't initialize with README (you already have one)

### 2.3 Push to GitHub

```bash
# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Push to GitHub
git branch -M main
git push -u origin main
```

---

## Step 3: Deploy to Vercel

### 3.1 Connect GitHub to Vercel

1. Go to https://vercel.com
2. Click "Add New Project"
3. Import your GitHub repository
4. Select the repository you just created

### 3.2 Configure Build Settings

Vercel should auto-detect Next.js settings:

- **Framework Preset:** Next.js
- **Build Command:** `npm run build`
- **Output Directory:** `.next`
- **Install Command:** `npm install`

### 3.3 Add Environment Variables

In Vercel project settings, add these environment variables:

#### Required Variables:

```
ABACUS_API_BASE_URL = https://your-abacus-instance.com/api
ABACUS_API_USERNAME = your_username
ABACUS_API_PASSWORD = your_password
THESYS_API_KEY = sk-th-your-api-key
```

#### Optional Variables:

```
EXA_API_KEY = your_exa_key (if using web search)
```

**Important:** 
- Make sure to add these for **Production**, **Preview**, and **Development** environments
- Click "Save" after adding each variable

### 3.4 Deploy

1. Click "Deploy"
2. Wait for build to complete (usually 2-5 minutes)
3. Your app will be live at: `https://your-project-name.vercel.app`

---

## Step 4: Verify Deployment

### 4.1 Check Application

1. Visit your Vercel URL
2. Verify the header shows "ADIB Co-Pilot"
3. Try a test query: "Show me a breakdown of all components by type with charts"
4. Verify ABACUS data loads correctly
5. Check that visualizations appear

### 4.2 Check Logs

In Vercel dashboard:
1. Go to your project
2. Click "Deployments"
3. Click on the latest deployment
4. Check "Functions" logs for any errors

### 4.3 Test ABACUS Connection

Look for these log messages:
```
[ABACUS Auth] ✅ Token obtained successfully
[ABACUS Client] ✅ GET /ComponentTypes successful
[ABACUS Tool] Filtering for ADIB architecture: Project | EA4.0 (ADIB)
```

---

## Step 5: Custom Domain (Optional)

### 5.1 Add Custom Domain in Vercel

1. Go to Project Settings → Domains
2. Add your domain (e.g., `adib-copilot.yourdomain.com`)
3. Follow Vercel's DNS configuration instructions

### 5.2 Configure DNS

Add these records to your DNS provider:

```
Type: CNAME
Name: adib-copilot (or your subdomain)
Value: cname.vercel-dns.com
```

---

## Troubleshooting

### Issue: Build Fails

**Check:**
- All dependencies in `package.json` are correct
- No TypeScript errors: `npm run build` locally
- Environment variables are set correctly

**Solution:**
```bash
# Test build locally first
npm run build

# If successful, push to GitHub
git add .
git commit -m "Fix build issues"
git push
```

### Issue: ABACUS Connection Fails

**Check:**
- Environment variables are set in Vercel
- ABACUS credentials are correct
- ABACUS API is accessible from Vercel's servers

**Solution:**
- Verify credentials in Vercel dashboard
- Check ABACUS API allows connections from Vercel IPs
- Review function logs in Vercel

### Issue: Thesys API Errors

**Check:**
- `THESYS_API_KEY` is set correctly
- API key has sufficient credits
- No billing issues

**Solution:**
- Verify API key in Vercel environment variables
- Check Thesys dashboard for usage/billing

### Issue: Visualizations Not Appearing

**Check:**
- Browser console for errors
- Network tab for failed requests
- Thesys API responses

**Solution:**
- Clear browser cache
- Check if AI is returning chart data
- Verify GenUI SDK is loaded correctly

---

## Continuous Deployment

### Automatic Deployments

Vercel automatically deploys when you push to GitHub:

```bash
# Make changes
git add .
git commit -m "Your commit message"
git push

# Vercel automatically builds and deploys
```

### Preview Deployments

- Every branch gets a preview URL
- Pull requests get automatic preview deployments
- Test changes before merging to main

---

## Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env.local` to Git
- ✅ Use Vercel's environment variables feature
- ✅ Rotate API keys regularly

### 2. Access Control
- ✅ Keep GitHub repository private
- ✅ Limit Vercel project access to team members
- ✅ Use Vercel's authentication features if needed

### 3. API Security
- ✅ ABACUS credentials stored securely in Vercel
- ✅ API calls made server-side only
- ✅ No sensitive data exposed to client

---

## Monitoring & Maintenance

### Vercel Analytics

Enable in Project Settings:
- Web Analytics: Track page views and performance
- Speed Insights: Monitor Core Web Vitals
- Real User Monitoring: Track actual user experience

### Error Tracking

Monitor in Vercel:
- Function logs for server errors
- Build logs for deployment issues
- Runtime logs for application errors

### Regular Updates

```bash
# Update dependencies
npm update

# Test locally
npm run build
npm start

# Push to GitHub (triggers deployment)
git add .
git commit -m "Update dependencies"
git push
```

---

## Production Checklist

Before going live:

- [ ] All environment variables set in Vercel
- [ ] Build succeeds without errors
- [ ] ABACUS connection working
- [ ] Visualizations displaying correctly
- [ ] "ADIB Co-Pilot" branding visible
- [ ] Test queries return expected results
- [ ] No console errors in browser
- [ ] Mobile responsive design works
- [ ] Performance is acceptable (< 5s query responses)
- [ ] Documentation is up to date

---

## Quick Reference Commands

### Git Commands
```bash
# Check status
git status

# Add all changes
git add .

# Commit changes
git commit -m "Your message"

# Push to GitHub
git push

# Create new branch
git checkout -b feature-name

# Switch branches
git checkout main
```

### NPM Commands
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test
```

### Vercel CLI (Optional)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from command line
vercel

# Deploy to production
vercel --prod

# View logs
vercel logs
```

---

## Support & Resources

### Documentation
- Next.js: https://nextjs.org/docs
- Vercel: https://vercel.com/docs
- Thesys: https://docs.thesys.dev

### Project Documentation
- `docs/abacus/` - ABACUS integration docs
- `docs/abacus/VISUALIZATION_GUIDE.md` - Visualization guide
- `docs/abacus/ADIB_ONLY_MODE.md` - ADIB configuration
- `README.md` - Project overview

---

## Summary

Your ADIB Co-Pilot is now ready for production deployment! 🚀

**Deployment Flow:**
1. ✅ Push code to GitHub
2. ✅ Connect GitHub to Vercel
3. ✅ Configure environment variables
4. ✅ Deploy automatically
5. ✅ Monitor and maintain

**Your app will be live at:** `https://your-project.vercel.app`

**Features in Production:**
- ✅ Real-time ADIB architecture analytics
- ✅ AI-powered natural language queries
- ✅ Beautiful visualizations (charts, graphs, tables)
- ✅ ADIB-focused enterprise architecture insights
- ✅ Fast, optimized performance
- ✅ Automatic deployments on every push

🎉 **Congratulations on deploying your Enterprise Architecture Analytics Platform!**
