# Postman Collection Guide

## Import the Collection

1. Open Postman
2. Click **Import** button (top left)
3. Select **File** tab
4. Choose `Proxify_Hackathon.postman_collection.json`
5. Click **Import**

## Setup Environment Variable

The collection uses a `base_url` variable. To set it:

1. Click on the collection name
2. Go to **Variables** tab
3. Set `base_url` to: `http://localhost:3000`
4. Click **Save**

Or create a Postman Environment:
1. Click **Environments** (left sidebar)
2. Click **+** to create new
3. Name it "Local Development"
4. Add variable: `base_url` = `http://localhost:3000`
5. Select this environment from the dropdown (top right)

## Collection Structure

### 1. Health Check
- **Health Check** - Verify server is running

### 2. Families
- **Create Family** - Set up a new family profile
- **Get Family by ID** - Retrieve family details
- **Get Family by Parent ID** - Get family using parentId
- **Update Family Preferences** - Modify family preferences

### 3. Children
- **Create Child** - Add a child to a family
- **Get Child** - Get child details
- **Update Child Preferences** - Update style preferences (swipe training)
- **Update Child Sizes** - Update current sizes

### 4. Subscriptions
- **Create Subscription** - Create a new subscription
- **Get Subscription** - Get subscription details
- **Trigger Subscription** ⭐ - **Most important!** Triggers the full workflow
- **Update Subscription** - Modify subscription

### 5. Orders
- **Create Order** - Manually create an order
- **Get Order** - Get order details
- **Get Orders by Subscription** - Get all orders for a subscription
- **Child Select Bundle** - Child chooses a bundle
- **Parent Approve Order** - Parent approves/denies order
- **Update Order Status** - Change order status

### 6. Brands & Products
- **Seed Products** - Populate database with sample products
- **Get Products** - Query products with filters
- **Get Brand Proposals** - Get proposals from a brand agent

### 7. AI Agents
- **Get Clarifying Questions** - Test AI question generation

## Quick Test Flow

### Step 1: Seed Products
```
POST /api/brands/seed
```
This populates the database with sample products.

### Step 2: Create Family
```
POST /api/families
```
Copy the `_id` from response for next steps.

### Step 3: Create Child
```
POST /api/children
```
Use `parentId` from step 2. Copy the `_id` from response.

### Step 4: Create Subscription
```
POST /api/subscriptions
```
Use `parentId` and `childId` from previous steps. Copy the `_id` from response.

### Step 5: Trigger Subscription ⭐
```
POST /api/subscriptions/:id/trigger
```
This is the main test! It will:
- Generate size predictions
- Create AI check-in message
- Get brand proposals
- Evaluate proposals with AI
- Generate bundle names
- Create an order

**Response includes:**
- `checkInMessage` - AI-generated message
- `sizePredictions` - Predicted sizes
- `bundles` - Generated outfit bundles
- `orderId` - Created order ID

### Step 6: Get Order
```
GET /api/orders/:orderId
```
Use the `orderId` from step 5. You should see:
- `brandProposals` array with bundles
- Each bundle has items with images
- AI-generated bundle names

### Step 7: Child Selects Bundle
```
POST /api/orders/:orderId/select-bundle
```
Use a `bundleId` from the order's `brandProposals`.

### Step 8: Parent Approves
```
POST /api/orders/:orderId/approve
```

## Testing Tips

### Using Variables
Replace placeholder values in requests:
- `CHILD_ID_HERE` → Actual child ID
- `FAMILY_ID_HERE` → Actual family ID
- `SUBSCRIPTION_ID_HERE` → Actual subscription ID

### Chaining Requests
1. Create a request
2. In **Tests** tab, add:
```javascript
pm.test("Save ID", function () {
    var jsonData = pm.response.json();
    pm.environment.set("child_id", jsonData._id);
});
```
3. Use `{{child_id}}` in subsequent requests

### Pre-request Scripts
Add to automatically set variables:
```javascript
// Set parentId if not exists
if (!pm.environment.get("parentId")) {
    pm.environment.set("parentId", "parent-" + Date.now());
}
```

## Example: Complete Flow Script

Add this to a **Pre-request Script** in "Create Child":

```javascript
// Auto-set parentId if creating family first
if (!pm.environment.get("parentId")) {
    pm.environment.set("parentId", "parent-" + Date.now());
}
```

Add this to **Tests** in "Create Family":

```javascript
pm.test("Save Family ID", function () {
    var jsonData = pm.response.json();
    pm.environment.set("family_id", jsonData.family._id);
    pm.environment.set("parent_id", jsonData.family.parentId);
});
```

Add this to **Tests** in "Create Child":

```javascript
pm.test("Save Child ID", function () {
    var jsonData = pm.response.json();
    pm.environment.set("child_id", jsonData._id);
});
```

Add this to **Tests** in "Create Subscription":

```javascript
pm.test("Save Subscription ID", function () {
    var jsonData = pm.response.json();
    pm.environment.set("subscription_id", jsonData._id);
});
```

Then use `{{family_id}}`, `{{child_id}}`, `{{subscription_id}}` in subsequent requests!

## Common Issues

### 404 Errors
- Make sure server is running on `http://localhost:3000`
- Check that IDs are correct (ObjectId format)

### 500 Errors
- Check server console for error messages
- Verify MongoDB is running
- Check AI API key is set in `.env`

### Empty Responses
- Make sure products are seeded first
- Verify family/child/subscription exist before triggering

## Collection Features

✅ All endpoints included
✅ Example request bodies
✅ Variable support (`{{base_url}}`)
✅ Organized by resource type
✅ Descriptions for complex endpoints
✅ Ready to use immediately

## Next Steps

1. Import the collection
2. Set `base_url` variable
3. Start with "Seed Products"
4. Follow the Quick Test Flow
5. Test "Trigger Subscription" - the main feature!

Happy testing! 🚀

