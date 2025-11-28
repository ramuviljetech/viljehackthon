# Testing Guide - Subscription Trigger

## How to Test `triggerSubscription`

### Prerequisites

1. **Seed Products** (if not already done):
   ```bash
   curl -X POST http://localhost:3000/api/brands/seed
   ```

2. **Create a Family**:
   - Go to `/setup` in the frontend
   - Fill in parent details and preferences
   - Complete the setup

3. **Add a Child**:
   - Go to `/subscriptions`
   - Click "Add Child"
   - Enter child name and age

4. **Create a Subscription**:
   - In `/subscriptions` page
   - Select subscription type (e.g., "Winter Gear")
   - Set a target date (can be in the past for testing)
   - Select items to include
   - Click "Create for [Child Name]"

### Method 1: Test via Frontend (Easiest)

1. **Navigate to Dashboard**:
   - Go to `http://localhost:5173/dashboard`

2. **Find Your Subscription**:
   - Look for "Active Subscriptions" section
   - You should see your subscription listed

3. **Trigger the Subscription**:
   - Click the "Trigger Subscription" button
   - Confirm the action
   - Wait for the process to complete

4. **Verify Results**:
   - You should see an alert with the AI-generated check-in message
   - You should be automatically redirected to `/select/[orderId]` (Kid Selection page)
   - On the Kid Selection page, you should see:
     - 3-5 outfit bundles with images
     - Bundle names (e.g., "Snow Adventurer", "Color Pop")
     - Prices, items, and attributes

### Method 2: Test via API (Direct)

#### Step 1: Get Your Subscription ID

```bash
# Get family data (replace with your familyId or parentId)
curl http://localhost:3000/api/families/YOUR_FAMILY_ID

# Look for the subscription _id in the response
```

#### Step 2: Trigger the Subscription

```bash
# Replace SUBSCRIPTION_ID with the actual ID from step 1
curl -X POST http://localhost:3000/api/subscriptions/SUBSCRIPTION_ID/trigger \
  -H "Content-Type: application/json"
```

#### Step 3: Check the Response

The response should include:
```json
{
  "checkInMessage": "AI-generated message about size predictions...",
  "sizePredictions": {
    "jacket": "128",
    "pants": "128",
    "boots": "34",
    ...
  },
  "bundles": [...],
  "orderId": "ORDER_ID_HERE"
}
```

#### Step 4: Verify the Order

```bash
# Get the order details
curl http://localhost:3000/api/orders/ORDER_ID_FROM_RESPONSE
```

You should see:
- `brandProposals` array with 3-5 bundles
- Each bundle should have:
  - `items` with product images
  - `totalPrice`
  - `name` (AI-generated)
  - `attributes` (warmth, waterproof, etc.)

### Method 3: Test via Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Run:

```javascript
// Get your subscription ID first
const familyId = localStorage.getItem('familyId');
fetch(`http://localhost:3000/api/families/${familyId}`)
  .then(r => r.json())
  .then(family => {
    const subId = family.subscriptions[0]._id;
    console.log('Subscription ID:', subId);
    
    // Trigger it
    return fetch(`http://localhost:3000/api/subscriptions/${subId}/trigger`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
  })
  .then(r => r.json())
  .then(result => {
    console.log('Trigger Result:', result);
    if (result.orderId) {
      window.location.href = `/select/${result.orderId}`;
    }
  });
```

## What to Verify

### ✅ Success Indicators

1. **AI Check-in Message**:
   - Should be a natural, conversational message
   - Mentions child's name
   - References size predictions
   - Asks about items that might still fit

2. **Size Predictions**:
   - Should have predictions for each item category
   - Should include confidence levels
   - Should flag items that might still fit

3. **Proposals Generated**:
   - Should have 3-5 bundles
   - Each bundle should have:
     - Multiple items (jacket, pants, boots, etc.)
     - Product images
     - Prices within budget
     - AI-generated names

4. **Order Created**:
   - Order status should be "pending"
   - Should have `brandProposals` array
   - Should be linked to subscription and child

### 🔍 Debugging

#### Check Server Logs

Watch your server console for:
- "Error generating clarifying questions" → AI API issue
- "Error getting proposals from [Brand]" → Product search issue
- "Error evaluating proposals" → AI evaluation issue
- "Error generating bundle names" → AI naming issue

#### Common Issues

1. **No products found**:
   ```bash
   # Make sure products are seeded
   curl -X POST http://localhost:3000/api/brands/seed
   ```

2. **AI not working**:
   - Check `.env` file has `OPENAI_API_KEY` or Azure OpenAI config
   - Check server logs for API errors
   - Verify API key is valid

3. **No bundles generated**:
   - Check if products match the required categories
   - Verify budget is sufficient
   - Check product filters (colors, sustainability, etc.)

4. **Images not showing**:
   - Verify products have `images` array
   - Check browser console for image loading errors
   - Ensure Unsplash URLs are accessible

## Testing Checklist

- [ ] Products seeded in database
- [ ] Family created with preferences
- [ ] Child added to family
- [ ] Subscription created
- [ ] Subscription trigger button visible in Dashboard
- [ ] Trigger button works and shows loading state
- [ ] AI check-in message appears
- [ ] Redirects to kid selection page
- [ ] Bundles display with images
- [ ] Bundle names are kid-friendly (AI-generated)
- [ ] Prices are within budget
- [ ] Order created in database
- [ ] Order linked to subscription and child

## Quick Test Script

Save this as `test-trigger.sh`:

```bash
#!/bin/bash

echo "🧪 Testing Subscription Trigger"
echo "================================"

# 1. Seed products
echo "1. Seeding products..."
curl -X POST http://localhost:3000/api/brands/seed

# 2. Get family (replace with your family ID)
FAMILY_ID="YOUR_FAMILY_ID"
echo "2. Getting family subscriptions..."
curl http://localhost:3000/api/families/$FAMILY_ID | jq '.subscriptions[0]._id'

# 3. Get subscription ID (replace with actual ID)
SUBSCRIPTION_ID="YOUR_SUBSCRIPTION_ID"
echo "3. Triggering subscription..."
curl -X POST http://localhost:3000/api/subscriptions/$SUBSCRIPTION_ID/trigger | jq

echo "✅ Test complete!"
```

Run with: `chmod +x test-trigger.sh && ./test-trigger.sh`

## Expected Flow

```
1. User clicks "Trigger Subscription"
   ↓
2. Backend: Predict sizes based on child's growth
   ↓
3. Backend: Generate AI check-in message
   ↓
4. Backend: Get proposals from Brand Agents
   ↓
5. Backend: Generate additional outfits
   ↓
6. Backend: AI evaluates all proposals
   ↓
7. Backend: Select top 3-5 bundles
   ↓
8. Backend: AI generates kid-friendly names
   ↓
9. Backend: Create order with proposals
   ↓
10. Frontend: Show check-in message
   ↓
11. Frontend: Redirect to kid selection page
   ↓
12. Frontend: Display bundles with images
```

## Performance Notes

- First trigger may take 10-30 seconds (AI calls)
- Subsequent triggers are faster (cached data)
- If timeout, check AI API response times
- Consider adding loading indicators for better UX

