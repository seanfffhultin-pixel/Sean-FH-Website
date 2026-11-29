# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
# Sean-FH-Website
# Sean-FH-Travels-Website
# Sean-FH-Website

## Automatic YouTube uploads

The homepage reads the newest public uploads from the `@seanfhtravels` channel. The newest upload longer than three minutes appears as the featured video; the next six qualifying uploads fill the recent reviews list. The page refreshes the feed every 15 minutes and keeps the existing video list as a fallback. This duration rule excludes Shorts, including square or vertical Shorts up to three minutes, but also filters out shorter long-form videos.

To enable live updates:

1. In Google Cloud Console, create a project, enable **YouTube Data API v3**, and create an API key.
2. Restrict the key to the YouTube Data API and to your website's HTTP referrers (include `localhost:3000/*` for development).
3. Copy `.env.example` to `.env.local` and set `REACT_APP_YOUTUBE_API_KEY` to the key.
4. Add the same variable to your hosting provider's build environment, then redeploy.

The API key is included in the browser bundle, so use the HTTP referrer and API restrictions above. Do not commit `.env.local`.

## Review ratings and comments

Review ratings are authored in `src/data/reviews.js`. Add a `categoryRatings` object to a review using scores from 0 to 10, for example:

```js
categoryRatings: {
  airline: 8,
  cabin: 8,
  seat: 7,
  crew: 9,
  food: 8,
  entertainment: 7,
  service: 9,
  departureAirport: 8,
  arrivalAirport: 7,
  checkIn: 8,
  lounge: 6,
  security: 8,
  airportFacilities: 7,
},
```

Comments are shared across visitors through Supabase. Create a Supabase project, run `supabase/comments.sql` in its SQL Editor, then add `REACT_APP_SUPABASE_URL` and the project's public publishable key as build environment variables (locally, put them in `.env.local`). Rebuild and redeploy after setting them. The publishable key is intended for browser use; the SQL enables read and post access only, and comments are immediately public. The app disables the comment form until these settings are present.

## Private site editor

The responsive editor is available at `/admin`. It can manage flights, airport names and coordinates, full reviews, reusable image assets, and the category ratings shown on individual reviews. The Reviews tab edits all review details, writes ordered heading, paragraph, quote and image blocks, arranges image layouts, and attaches YouTube videos. Uploads in the Assets tab can be selected directly in review image blocks. Editing is protected by Supabase Auth and the `site_admins` allowlist.

To connect it:

1. Create a Supabase project (the same project can store comments) and run both `supabase/comments.sql` and `supabase/site-editor.sql` in the SQL Editor.
2. In **Authentication → Users**, create your own user. Copy its UUID, then run the final `insert into public.site_admins` statement in `supabase/site-editor.sql` with that UUID in place of the example.
3. Set `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_PUBLISHABLE_KEY` in `.env.local` and in your hosting provider's build settings. Restart the local server and redeploy the site after changing these values.
4. Visit `/admin`, sign in with that user, and use the import buttons once to copy the current flights, airports and any ratings already in code into Supabase.

The frontend uses only the public anon key. Never add a Supabase service-role key to `.env.local` or the hosting frontend environment. Until Supabase is configured and the data has been imported, the public pages continue to use their bundled flights, airports and ratings. Keep the source data in version control as a backup.

For a project that already has the editor database, run `supabase/site-editor.sql` again after deploying this change. It creates the review records and reusable asset tables used by the Reviews and Assets tabs. Existing reviews load from the bundled data and can be saved as editor-managed records.

### Gallery uploads

To allow uploads from the private editor, run `supabase/gallery-storage.sql` in the Supabase SQL Editor after `site-editor.sql`. It creates the public `gallery-images` bucket and an image metadata table; only accounts in `site_admins` can upload or delete. The Gallery tab accepts JPEG, PNG, WebP and AVIF files up to 15 MB. Review image blocks use the same bucket and file limits; those uploads are kept with the review instead of appearing in the public gallery.

Gallery uploads are shown before the code-bundled photos. They default to newest first and can be manually reordered with Move up/Move down in `/admin`; code-bundled photos keep the order in `src/pages/Gallery.js`. Flight log entries and reviews are displayed newest to oldest by their dates.

### Flight-specific video links

Each flight can have its own YouTube URL or video ID in the private editor, even if it has no written review. On a project that already ran `site-editor.sql`, run `supabase/flight-video-links.sql` once to add the flight video column. Then deploy the updated site, edit the flight in `/admin`, and paste the video URL or ID.
