# MoodVault - All Pages/Screens for UI Mockups
## Complete List for Demo Flow

---

## **AUTHENTICATION & ONBOARDING FLOW (4 screens)**

### 1. **Logo Splash Screen**
- **Purpose:** Initial loading screen
- **Elements:**
  - MoodVault logo (centered, animated)
  - Loading animation (3 dots or progress bar)
  - Background: Gradient (#F3F4F6 to light blue)
- **Duration:** 5 seconds
- **Note:** First thing users see when opening app

---

### 2. **Premium Splash Screen** (Optional - shown before onboarding)
- **Purpose:** Premium branding/intro
- **Elements:**
  - Premium branding
  - Animated elements
  - "Welcome to MoodVault" message
- **Note:** Only shown on first launch

---

### 3. **Onboarding Flow** (3-4 slides)
- **Purpose:** Introduce app features to new users
- **Elements:**
  - Multiple slides (swipeable)
  - Feature highlights:
    - Privacy-first approach
    - On-device AI
    - Crisis detection
    - Coping tools
  - "Get Started" button on last slide
- **Note:** Non-skippable, shown only once

---

### 4. **Login Screen**
- **Purpose:** User authentication
- **Elements:**
  - MoodVault logo (top)
  - "Welcome Back" heading
  - Email input field
  - Password input field (with show/hide toggle)
  - "Sign In" button
  - "Forgot Password?" link
  - Divider: "OR"
  - "Continue with Google" button (with Google icon)
  - "Don't have an account? Sign Up" link (bottom)
- **Colors:** Clean white background, blue accent buttons

---

### 5. **Signup Screen**
- **Purpose:** New user registration
- **Elements:**
  - MoodVault logo (top)
  - "Create Account" heading
  - Name input field
  - Email input field
  - Password input field (with show/hide toggle)
  - Confirm Password field
  - "Sign Up" button
  - Divider: "OR"
  - "Sign up with Google" button (with Google icon)
  - "Already have an account? Sign In" link (bottom)
- **Colors:** Same as login, consistent design

---

## **MAIN APP SCREENS (5 tabs)**

### 6. **Home Screen** (Main Tab - "Home")
- **Purpose:** Main dashboard, mood input
- **Elements:**
  - **Header:**
    - Dynamic greeting (GOOD MORNING/AFTERNOON/EVENING/NIGHT)
    - "MoodVault" title
    - Profile avatar (top right, clickable → goes to Profile)
  - **Input Card:**
    - Large text input: "How are you feeling today, [Name]?"
    - Voice input button (mic icon)
    - "Analyze" button
    - Privacy note: "Your data stays on your device"
  - **Emotional Forecast:**
    - "Emotional Forecast" header with bar chart icon
    - Bar chart showing mood trends
    - Trend text (e.g., "Looking positive this week")
  - **Gratitude Journal:**
    - "Gratitude Journal" header
    - Input field for new entry
    - Past entries list (last 3-5 entries)
    - "View All" link
  - **Analysis Results** (shown after input):
    - "JUST NOW" divider
    - Detected mood card with emotion tag
    - Intensity bar (0-100%)
    - AI Reflection box
    - Suggested Coping Plan button (if applicable)
  - **Crisis Alert** (if detected):
    - Red alert banner
    - Crisis resources
    - Emergency helpline numbers
- **Bottom Navbar:** Always visible (Home, Journal, Wellness, Tools, Profile)
- **Colors:** Light gray background (#F3F4F6), white cards

---

### 7. **Journal/Trends Screen** (Tab - "Journal")
- **Purpose:** View past entries, trends, insights
- **Elements:**
  - **Header:** "Journal" title
  - **Mood Intensity Chart:**
    - Line/bar chart showing mood over time
    - Weekly view
  - **Weekly Insight Card:**
    - Summary of week's mood patterns
    - Key insights
  - **Weather Effect Card:**
    - Correlation between weather and mood
    - Visual representation
  - **Community Trends Card:**
    - Anonymous community mood data
    - Comparison with your mood
  - **Recent Journals Section:**
    - List of last 10 entries from home page
    - Each entry shows:
      - Date/time
      - Mood tag
      - Preview text
      - Intensity
  - **Empty State:** (if no entries)
    - "Start journaling" message
    - Illustration/icon
- **Bottom Navbar:** Always visible
- **Colors:** Same as home, consistent design

---

### 8. **Wellness/Chat Screen** (Tab - "Wellness" - Center button)
- **Purpose:** AI Therapist chat interface
- **Elements:**
  - **Header:** "AI Wellness Companion"
  - **Chat Interface:**
    - Chat messages (user and AI)
    - Input field at bottom
    - Send button
    - Voice input option
  - **Welcome Message:**
    - "Hi! I'm here to help you..."
    - Getting started prompts
  - **Chat Bubbles:**
    - User messages (right, blue)
    - AI messages (left, gray)
  - **Typing Indicator:** When AI is responding
- **Bottom Navbar:** Always visible (Wellness is center elevated button)
- **Colors:** Chat interface, clean design

---

### 9. **Coping Tools Screen** (Tab - "Tools")
- **Purpose:** Quick relief exercises and tools
- **Elements:**
  - **Header:** "Quick Relief" or "Coping Tools"
  - **Tool Cards Grid (2 columns):**
    1. **Box Breathing**
       - Icon: Breathing/circle
       - Description: "4-4-4-4 breathing technique"
    2. **5-4-3-2-1 Grounding**
       - Icon: Hand/fingers
       - Description: "Grounding technique"
    3. **Progressive Muscle Relaxation (PMR)**
       - Icon: Body/muscle
       - Description: "Tense and release"
    4. **Affirmations**
       - Icon: Heart/quote
       - Description: "Positive statements"
    5. **Reframing Exercise**
       - Icon: Brain/thought
       - Description: "Reframe negative thoughts"
    6. **Relaxation Sounds**
       - Icon: Music/sound waves
       - Description: "Calming sounds"
  - **Panic Button** (if applicable):
    - Red button at bottom
    - "Emergency Help" text
- **Bottom Navbar:** Always visible
- **Colors:** Grid layout, card-based design

---

### 10. **Settings/Profile Screen** (Tab - "Profile")
- **Purpose:** User profile and app settings
- **Elements:**
  - **Profile Header:**
    - Large profile avatar (circular, editable)
    - User name (from Firebase)
    - "Member since [date]" text
  - **Settings List:**
    - **Personal Information** (→ opens Personal Info page)
      - Icon: User/person
      - Arrow indicator
    - **Wellness Goals** (→ opens Wellness Goals page)
      - Icon: Target/goal
      - Arrow indicator
    - **Help Center** (→ opens Help Center page)
      - Icon: Help/question mark
      - Arrow indicator
    - **Logout** (→ confirmation dialog)
      - Icon: Logout/exit
      - Red text color
  - **App Info:**
    - App version
    - Privacy policy link
- **Bottom Navbar:** Always visible
- **Colors:** Clean white, profile section highlighted

---

## **SUB-SCREENS & MODALS (8 screens)**

### 11. **Personal Information Page**
- **Purpose:** Edit personal details
- **Elements:**
  - **Header:** "Personal Information" with back button
  - **Form Fields:**
    - Full Name (text input)
    - Date of Birth (date picker)
    - Gender (selector: Male/Female/Other)
    - Phone Number (text input)
    - Email (text input, from Firebase)
    - Address (text input)
    - Emergency Contact Name
    - Emergency Contact Number
  - **Save Button:** (bottom)
- **Navigation:** Back button to Profile
- **Colors:** Form layout, clean inputs

---

### 12. **Wellness Goals Page**
- **Purpose:** Set and track wellness goals
- **Elements:**
  - **Header:** "Wellness Goals" with back button
  - **Goal Cards:**
    - Sleep quality goal
    - Exercise goal
    - Meditation goal
    - Social connection goal
    - Stress management goal
  - **Each Goal Shows:**
    - Goal name
    - Progress bar
    - Target vs current
    - Edit button
  - **Add New Goal Button:**
- **Navigation:** Back button to Profile
- **Colors:** Goal cards with progress indicators

---

### 13. **Help Center Page**
- **Purpose:** Support and resources
- **Elements:**
  - **Header:** "Help Center" with back button
  - **Sections:**
    - FAQ (Frequently Asked Questions)
    - Contact Support
    - Crisis Resources
    - Privacy Policy
    - Terms of Service
    - App Tutorial
  - **Each Section:**
    - Expandable/collapsible
    - Or separate page
- **Navigation:** Back button to Profile
- **Colors:** Help/support themed

---

### 14. **Box Breathing Exercise**
- **Purpose:** Breathing exercise tool
- **Elements:**
  - **Header:** "Box Breathing" with back button
  - **Breathing Circle:**
    - Large animated circle (expands/contracts)
    - Instructions: "Breathe In" / "Hold" / "Breathe Out" / "Hold"
    - Timer: 4-4-4-4 seconds
  - **Controls:**
    - Start/Pause button
    - Reset button
  - **Instructions Text:**
    - How to do box breathing
- **Navigation:** Back button to Coping Tools
- **Colors:** Calming blue/green, centered circle

---

### 15. **5-4-3-2-1 Grounding Technique**
- **Purpose:** Grounding exercise
- **Elements:**
  - **Header:** "5-4-3-2-1 Grounding" with back button
  - **Step-by-Step Interface:**
    - Current step indicator (1-5)
    - Step name: "5 Things You See" / "4 Things You Touch" / etc.
    - Input fields for each step (5 inputs, then 4, then 3, etc.)
    - Progress bar at bottom
  - **Navigation:**
    - Next button
    - Back button
  - **Completion Screen:**
    - "Great job!" message
    - Summary of inputs
- **Navigation:** Back button to Coping Tools
- **Colors:** Step-by-step interface, input-focused

---

### 16. **Progressive Muscle Relaxation (PMR)**
- **Purpose:** Muscle relaxation exercise
- **Elements:**
  - **Header:** "Progressive Muscle Relaxation" with back button
  - **Body Diagram:**
    - Human body illustration
    - Highlighted body parts (current step)
  - **Step Indicator:**
    - Current step name (e.g., "Tense Your Feet")
    - Timer: 5 seconds tense, 5 seconds release
  - **Progress:**
    - Circular progress ring
    - Linear progress bar at bottom
    - Step counter (e.g., "Step 3 of 16")
  - **Controls:**
    - Pause button
    - Instructions text
- **Navigation:** Back button to Coping Tools
- **Colors:** Body-focused, relaxation theme

---

### 17. **Affirmations Page**
- **Purpose:** Positive affirmations
- **Elements:**
  - **Header:** "Affirmations" with back button
  - **Dynamic Greeting:** (Good Morning/Afternoon/Evening)
  - **Category Chips:**
    - Confidence
    - Motivation
    - Self-Love
    - Gratitude
  - **Hero Affirmation Card:**
    - Large, prominent affirmation
    - Share button
    - Favorite button
  - **More Affirmations Section:**
    - List of affirmations
    - Each with favorite/share buttons
  - **Add Custom Affirmation:**
    - Input field
    - Add button
- **Navigation:** Back button to Coping Tools
- **Colors:** Positive, uplifting colors

---

### 18. **Reframing Exercise**
- **Purpose:** Reframe negative thoughts
- **Elements:**
  - **Header:** "Reframing Exercise" (left-aligned) with back button
  - **Input Section:**
    - "What's bothering you?" prompt
    - Large text input
  - **Reframed Thought:**
    - AI-generated reframed positive thought
    - Displayed in card
  - **Save/Share Button:**
- **Navigation:** Back button to Coping Tools
- **Colors:** Thought-focused, clean design

---

### 19. **Relaxation Sounds Player**
- **Purpose:** Play calming sounds
- **Elements:**
  - **Header:** "Relaxation Sounds" with back button
  - **Sound List:**
    - Gentle Rain
    - Ocean Waves
    - Forest Ambience
    - White Noise
    - etc.
  - **Each Sound:**
    - Name
    - Play/Pause button
    - Volume control
  - **Currently Playing:**
    - Large player interface
    - Waveform visualization
- **Navigation:** Back button to Coping Tools
- **Colors:** Sound-themed, calming

---

### 20. **Crisis Alert Modal**
- **Purpose:** Emergency help when crisis detected
- **Elements:**
  - **Alert Banner:**
    - Red background
    - "Crisis Detected" heading
    - Warning icon
  - **Emergency Resources:**
    - Indian helpline numbers:
      - AASRA: 91-9820466726
      - Vandrevala Foundation: 1860-2662-345
      - iCall: 022-25521111
    - "Call Now" buttons for each
  - **Get Immediate Support Button:**
    - Large, prominent
    - Calls primary helpline
  - **Dismiss Button:**
    - "I'm okay" option
- **Display:** Overlay/modal on Home screen
- **Colors:** Red alert theme, urgent

---

### 21. **Coping Plan Card Modal**
- **Purpose:** Show suggested coping plan
- **Elements:**
  - **Modal Overlay:** (semi-transparent background)
  - **Card Content:**
    - "Suggested Coping Plan" header
    - Plan steps (numbered list)
    - Activities suggested
    - Duration (e.g., "5 min grounding exercise")
  - **Close Button:** (X icon, top right)
- **Display:** Modal overlay on Home screen
- **Colors:** Card design, overlay background

---

## **BOTTOM NAVIGATION BAR** (Always Visible)

### Bottom Navbar Design:
- **5 Tabs:**
  1. **Home** (house icon) - Active: bold, dark color
  2. **Journal** (book icon)
  3. **Wellness** (spa icon) - **CENTER ELEVATED BUTTON**
     - Circular, elevated
     - Dark background (#1e293b)
     - White icon
     - Shadow effect
  4. **Tools** (grid icon)
  5. **Profile** (person icon)
- **Design:**
  - White background
  - Top border (light gray)
  - Icons with labels below
  - Active tab: dark color (#1e293b)
  - Inactive tabs: gray (#9ca3af)
  - Height: 72px + safe area

---

## **DEMO FLOW SUGGESTION**

### **Recommended Flow for Pitch:**

1. **Logo Splash** → Shows branding
2. **Onboarding** (1-2 slides) → Shows privacy-first approach
3. **Login/Signup** → Quick auth (can skip in demo)
4. **Home Screen** → Main dashboard
   - Show input card
   - Show analysis results
5. **Coping Tools** → Show available tools
6. **Box Breathing** → Demo one exercise
7. **Profile/Settings** → Show personalization
8. **Journal/Trends** → Show analytics
9. **Crisis Alert** (if time) → Show safety features

---

## **KEY DESIGN ELEMENTS FOR ALL SCREENS**

### **Color Palette:**
- **Primary:** #4C739A (Calming blue)
- **Secondary:** #22C55E (Growth green)
- **Background:** #F3F4F6 (Light gray)
- **Text:** #111827 (Dark gray)
- **Accent:** #6366F1 (Purple for Wellness button)
- **Alert:** #DC2626 (Red for crisis)

### **Typography:**
- **Headings:** Bold, 24-30px
- **Body:** Regular, 16-18px
- **Labels:** Medium, 14px

### **Common UI Elements:**
- Rounded corners (12-16px)
- Card shadows (subtle)
- Consistent spacing (16-24px)
- Icons from MaterialIcons
- Clean, minimal design

### **Mobile Considerations:**
- Safe area insets (notch, navigation bar)
- Touch targets (min 44x44px)
- Responsive for different screen sizes
- Bottom navbar always accessible

---

## **SUMMARY FOR STICH**

**Total Screens to Design: 21**

**Priority Order:**
1. **Must Have (Core Demo):**
   - Logo Splash
   - Login/Signup
   - Home Screen
   - Coping Tools
   - Profile/Settings
   - Bottom Navbar

2. **Should Have (Full Demo):**
   - Onboarding
   - Journal/Trends
   - Wellness/Chat
   - Box Breathing
   - 5-4-3-2-1 Grounding
   - Crisis Alert

3. **Nice to Have (Complete):**
   - PMR
   - Affirmations
   - Reframing
   - Personal Info
   - Wellness Goals
   - Help Center

**Design Style:**
- Clean, modern, minimal
- Privacy-focused (calming colors)
- Student-friendly (approachable)
- Professional but warm
- Consistent across all screens

---

**All screens should maintain:**
- ✅ Consistent color scheme
- ✅ Same bottom navbar (where applicable)
- ✅ Back navigation (where applicable)
- ✅ Safe area handling
- ✅ Mobile-first design
- ✅ Accessibility considerations

