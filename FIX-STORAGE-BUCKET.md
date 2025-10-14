# Fix Storage Bucket Issue

## Problem
You're getting "Failed to upload image" because the Supabase storage bucket doesn't exist yet.

## Solution - Choose ONE method:

### Method 1: Using Supabase SQL Editor (RECOMMENDED)
1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Select your project
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy and paste the ENTIRE contents of `setup-storage.sql` file
6. Click **Run** or press Ctrl+Enter
7. You should see "Success. No rows returned"

### Method 2: Manual Creation in Dashboard
1. Go to your Supabase project dashboard
2. Click **Storage** in the left sidebar
3. Click **Create a new bucket**
4. Enter bucket name: `book-images`
5. Make sure **Public bucket** is checked ✅
6. Click **Create bucket**
7. Click on the `book-images` bucket
8. Go to **Policies** tab
9. You'll need to manually create policies (Method 1 is easier)

## Temporary Workaround
The app now allows you to create books WITHOUT images while the bucket is being set up:
- You'll see a warning message, but the book will be created successfully
- Once the bucket is configured, you can add images to new books

## After Setup
1. Refresh your browser
2. Try creating a book with an image
3. Check the console - you should see "✅ Image uploaded: [URL]"
4. The book should appear with the image in My Books page

## Verify It Worked
After running the SQL or creating the bucket:
1. Go to Supabase Dashboard > Storage
2. You should see `book-images` bucket listed
3. The bucket should be marked as "Public"
4. Try uploading an image through your app
5. Check console logs for success message
