Create a personal coffee logging web app.

Tech stack:

* React + TypeScript
* Vite
* Firebase Auth
* Firestore
* Tailwind CSS for styling
* Use a clean, modern UI with mobile-friendly forms

App purpose:
I want to log every time I make coffee, including the coffee bag, brew method, equipment, brew parameters, and ratings for that specific brew attempt. I also want analytics that help me understand which coffees, brew methods, equipment, and brew parameters produce the highest-rated cups for me.

Important product model:

* Do not store a standalone rating directly on a coffee bag.
* Do not store a standalone rating directly on a brew method.
* Do not store a standalone rating directly on equipment.
* Ratings belong only to individual BrewLog records.
* Coffee bag ratings, brew method ratings, equipment ratings, personal preference analytics, and future community ratings should all be computed from brew logs.
* A single coffee bag can have different ratings depending on brew method, equipment, and brew parameters.
* In the future, public brew logs may be used to compute community-level ratings.
* Private brew logs should only be visible to the user who created them.

Authentication:

* Users must sign in.
* Brew logs are user-specific.
* Coffee bags, brew methods, and equipment are shared/global data.
* Users can add new coffee bags and equipment to the shared database.
* Users cannot add new brew methods.

Core entities:

1. User

Fields:

* id
* displayName
* email
* createdAt

2. CoffeeBag

Fields:

* id
* productId (optional, links into generic Product catalog)
* roasterId (optional, links to Roaster)
* name
* roaster/company
* origin
* country/region
* roastLevel: light, medium-light, medium, medium-dark, dark
* roastDate
* process: washed, natural, honey, anaerobic, other
* beanType: arabica, robusta, blend, unknown
* tastingNotes: string[]
* createdByUserId
* createdAt
* updatedAt

Notes:

* Coffee bags are shared/global.
* Coffee hierarchy is Roaster -> Coffee. Coffee bag records can remain for MVP compatibility, but the catalog model should support roaster-level grouping and detail pages.
* Coffee bags do not have a rating field.
* Ratings for coffee bags are computed from brew logs that reference the coffee bag.
* Community ratings for coffee bags should eventually be computed from public brew logs.

2a. Roaster

Fields:

* id
* name
* slug
* country/region
* website
* createdByUserId
* createdAt
* updatedAt

Notes:

* Roasters are shared/global.
* A roaster can have many coffee products.
* A roaster detail page should list all coffees from that roaster and support filters like roast level, origin, region, process, coffee type, and tasting profile.

2b. Product

Generic catalog collection used for coffee and equipment.

Fields:

* id
* productType: coffee or equipment
* name
* parentId
* parentName
* status: active, archived, coming-soon
* searchKeywords[]
* coffee: coffee-specific details, when productType is coffee
* equipment: equipment-specific details, when productType is equipment
* createdByUserId
* createdAt
* updatedAt

Notes:

* Product allows a single listing/search/filter pattern across coffees and equipment.
* Coffee products should live under a roaster parent.
* Equipment products can use brand or equipment type as their parent/grouping.
* Product pages should support listing all coffee products, all coffee bags, and all equipment with filters appropriate to the product type.

3. BrewMethod

Fields:

* id
* name: Espresso, Pour Over, Moka Pot, French Press, AeroPress, etc.
* allowedParameters: list of parameter definitions

Each parameter definition should include:

* key
* label
* type: number, text, select
* unit, if applicable
* options, if select
* required: boolean

Example brew method parameters:

Espresso:

* doseGrams
* yieldGrams
* grindSize
* brewTimeSeconds
* waterTemperatureC
* pressureBars

Pour Over:

* coffeeGrams
* waterGrams
* grindSize
* waterTemperatureC
* brewTimeSeconds
* numberOfPours
* dripperType

Moka Pot:

* coffeeGrams
* waterAmount
* grindSize
* heatLevel
* brewTimeSeconds

French Press:

* coffeeGrams
* waterGrams
* grindSize
* waterTemperatureC
* steepTimeSeconds

AeroPress:

* coffeeGrams
* waterGrams
* grindSize
* waterTemperatureC
* brewTimeSeconds
* invertedMethod: yes/no

Notes:

* Brew methods are shared/global.
* Brew methods are predefined seed data.
* Users cannot create, update, or delete brew methods from the client.
* Brew methods do not have a rating field.
* Ratings for brew methods are computed from brew logs that reference the brew method.

4. Equipment

Fields:

* id
* name
* brand
* model
* equipmentType: espresso machine, grinder, dripper, kettle, scale, moka pot, french press, aeropress, etc.
* compatibleBrewMethods: brewMethodIds[]
* createdByUserId
* createdAt
* updatedAt

Notes:

* Equipment is shared/global.
* Users can add new equipment.
* Equipment does not have a rating field.
* Ratings for equipment are computed from brew logs that reference the equipment.

5. BrewLog

Fields:

* id
* userId
* coffeeBagId
* brewMethodId
* equipmentIds[]
* brewParameters: object keyed by brew method parameter keys
* rating:

  * overall: 1-10
  * acidity: 1-10
  * bitterness: 1-10
  * sweetness: 1-10
  * body: 1-10
  * aroma: 1-10
  * aftertaste: 1-10
* notes
* visibility: private or public
* brewedAt
* createdAt
* updatedAt

Notes:

* BrewLog is the main record of a single coffee-making attempt.
* Each brew log has exactly one coffee bag.
* Each brew log has exactly one brew method.
* Each brew log can have one or more equipment items.
* Ratings apply only to this specific brew attempt.
* Analytics should aggregate ratings across brew logs.
* For the MVP, brew logs can default to private.
* The data model should support public brew logs later for community analytics.

6. CoffeeBagBrewMethodStats

This is a future aggregate collection. Include the TypeScript type and Firestore schema design, but do not fully implement Cloud Function updates in the MVP unless it is straightforward.

Fields:

* id: `${coffeeBagId}_${brewMethodId}`
* coffeeBagId
* brewMethodId
* averageOverallRating
* averageAcidity
* averageBitterness
* averageSweetness
* averageBody
* averageAroma
* averageAftertaste
* ratingCount
* updatedAt

Purpose:

* This collection stores derived community-level analytics.
* It should be computed from public BrewLog records.
* It should not be manually edited by users.
* It allows showing a community rating for each coffee bag by brew method.

Example:
A single coffee bag can have different community ratings depending on brew method:

* Coffee Bag A + Espresso: 8.2 average rating from 40 public logs
* Coffee Bag A + Pour Over: 9.1 average rating from 75 public logs
* Coffee Bag A + Moka Pot: 7.4 average rating from 12 public logs

Main user flow:

1. User signs in.
2. User clicks “New Brew Log.”
3. User selects a coffee bag from the global coffee bag database.
4. If the coffee bag does not exist, user can add it.
5. User selects a predefined brew method.
6. User selects equipment compatible with that brew method.
7. If equipment does not exist, user can add it.
8. App displays only the brew parameters relevant to the selected brew method.
9. User enters brew parameters.
10. User enters ratings and notes for this specific brew attempt.
11. User chooses whether the log is private or public.
12. User saves the brew log.

Required pages:

* Dashboard
* New Brew Log
* Brew Logs List
* Brew Log Detail
* Coffee Bags List
* Coffee Bag Detail
* Roaster Detail / Roaster Coffees List
* Add Coffee Bag
* Equipment List
* Equipment Detail
* Add Equipment
* Analytics

Dashboard:
Show a quick summary for the signed-in user:

* Recent brew logs
* Average overall rating
* Best-rated coffee bag based on the user’s brew logs
* Best-rated brew method based on the user’s brew logs
* Most-used coffee bag
* Most-used brew method

Coffee Bag Detail:
For a selected coffee bag, show:

* Product-detail layout with a large coffee visual on the left and coffee/roaster information on the right
* Coffee hierarchy: roaster first, then the specific coffee
* Compact inline metadata, not large information boxes
* Tasting notes, origin, region, process, roast level, bean type, and other coffee details
* Brew details below the product header
* User’s brew logs using this coffee bag
* Average overall rating computed from the user’s brew logs
* Average rating breakdown for acidity, bitterness, sweetness, body, aroma, and aftertaste
* Best brew method for this coffee bag based on the user’s average overall rating
* Best-rated brew logs for this coffee bag
* Placeholder section for future community ratings by brew method

Roaster Detail / Roaster Coffees List:

* Show all coffees from one roaster.
* Use a catalog grid with a left filter rail and sort controls.
* Filters should include roast level, origin, region, process, coffee type, tasting profile, and price/weight when available.
* Use a clean product-listing pattern: large pale product image panels, roaster/name text below, sparse controls, and strong whitespace.

Equipment Detail:
For a selected equipment item, show:

* Equipment information
* User’s brew logs using this equipment
* Average overall rating computed from the user’s brew logs
* Best coffee bags used with this equipment
* Best brew methods used with this equipment

Analytics page:
Build analytics for the signed-in user using only their own brew logs.

Include:

* Average overall rating by coffee bag
* Average overall rating by brew method
* Average overall rating by equipment
* Highest-rated coffee bags
* Highest-rated brew methods
* Highest-rated equipment
* Most-used coffee bags
* Most-used brew methods
* Most-used equipment
* Average rating by roast level
* Average rating by origin
* Average rating by process
* Average rating by roaster/company
* Average rating by bean type

For a selected coffee bag and brew method:

* Show all matching brew logs sorted by highest overall rating
* Show the average rating for that coffee bag + brew method combination
* Show the top-rated parameter combinations
* Summarize which brew parameters seem to produce better ratings

User preference summary:
Based on the user’s brew logs, show:

* Best roast level by average overall rating
* Best origin by average overall rating
* Best process by average overall rating
* Best bean type by average overall rating
* Best brew method by average overall rating
* Best roaster/company by average overall rating
* Best equipment by average overall rating

Future community analytics:
Design the data model so the app can later support community analytics without changing the core structure.

Future community features:

* Community average rating for each coffee bag
* Community average rating for each coffee bag by brew method
* Community average rating breakdown for acidity, bitterness, sweetness, body, aroma, and aftertaste
* Community best brew method for a coffee bag
* Community best parameters for a coffee bag + brew method
* Community rating count shown next to every average

Community analytics rules:

* Community analytics should use only public brew logs.
* Private brew logs should never be visible to other users.
* Private brew logs should not be included in community analytics.
* Aggregate community stats should not be manually writable by users.
* In a future version, use Firebase Cloud Functions or another backend process to update CoffeeBagBrewMethodStats whenever a public BrewLog is created, updated, or deleted.
* Community analytics should always show ratingCount next to averages.
* If ratingCount is low, the UI should indicate that the community rating is based on limited data.

Implementation requirements:

* Create a clean Firestore schema.
* Include TypeScript types for all entities.
* Include Firebase security rules:

  * authenticated users can read global coffee bags, brew methods, and equipment
  * authenticated users can create coffee bags and equipment
  * authenticated users can update coffee bags and equipment they created
  * users cannot create, update, or delete brew methods from the client
  * users can create their own brew logs
  * users can update and delete their own brew logs
  * private brew logs can only be read by the user who created them
  * public brew logs can be read by authenticated users
  * public brew logs may be used for community analytics
  * aggregate community stats should be readable by authenticated users
  * aggregate community stats should not be manually writable by users from the client
* Include seed data for brew methods and their allowed parameters.
* Use reusable React components for forms, rating inputs, selectors, detail pages, and analytics cards.
* Add validation so users cannot save a brew log without coffee bag, brew method, required brew parameters, and overall rating.
* Include basic loading, empty, and error states.
* Make the UI usable on mobile and desktop.
* Include setup instructions in the README.

Analytics implementation guidance:

* Start with simple client-side aggregation from the signed-in user’s brew logs.
* Avoid over-engineering analytics in the first version.
* For “best” values, use average overall rating.
* Show sample size next to averages so the user can tell whether a result is based on 1 brew log or many.
* If there is not enough data, show a helpful empty state instead of misleading analytics.
* For the MVP, do not implement full community analytics unless it is simple. Prioritize making the schema future-ready.

Build the app as an MVP first. Prioritize a working data model, reliable forms, Firestore integration, good security rules, and useful personal analytics over visual polish.
