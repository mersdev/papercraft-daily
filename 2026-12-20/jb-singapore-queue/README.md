# Why the Causeway queue outlasts the drive / 为什么过新柔长堤，排队比开车还久？

Editorial date: 20 December 2026 (Malaysia time).

A short drive can still mean a long border wait. A paper Causeway shows why cars stack up and what to check before leaving.

## Sources

- [The Straits Times · 19 December 2026](https://www.straitstimes.com/singapore/expect-2-hour-wait-or-longer-at-woodlands-checkpoint-ica). ICA’s warning for Woodlands departures and the location of the queue at BKE Exit 10A.
- [US Federal Highway Administration · Recurring Traffic Bottlenecks, Appendix A](https://ops.fhwa.dot.gov/publications/fhwahop18013/appa.htm). How a queue forms upstream and dissipates when demand drops.

- [The Star / The Straits Times · 19 December 2026](https://www.thestar.com.my/aseanplus/aseanplus-news/2026/12/19/expect-two-hour-wait-or-longer-at-woodlands-checkpoint-singapore): Reports ICA’s 2+ hour morning warning for travel from Singapore towards Malaysia. Not a live estimate.
- [ICA · Year-end land checkpoint advisory](https://www.ica.gov.sg/about-ica/news-and-publications/media-room/heavy-traffic-expected-at-land-checkpoints-during-year-end-school-holidays--travellers-reminded-to-check-their-passports-and-qr-codes): Official holiday travel guidance and traffic update channels.
- [ICA · QR code clearance rules](https://www.ica.gov.sg/information-and-e-services/entry-and-departure/travel-by-road/qr-code-for-immigration-clearance-at-land-checkpoints): Document and eligibility guidance. The animation’s example numbers are illustrative.
- [LTA · Woodlands and Tuas traffic cameras](https://onemotoring.lta.gov.sg/content/onemotoring/home/driving/traffic_information/traffic-cameras.html): Official source for current conditions; this story is a historical example.

## Reel

[Play the reel](index.html) or [watch the captioned MP4](reel-watch.html). The 2:26 English cut uses a new synthetic narration. Tap the playing scene to pause and change settings. The web reel also offers silent Simplified Chinese captions. [Full story](story.html) retains the interactive chapters and separate English and Mandarin recordings.

The first chart uses one paper car for five minutes of waiting. Twenty-four icons show the two-hour lower bound of the historical warning. This scale says nothing about the time to process one vehicle.

The next chart counts vehicles. In this example a lane starts empty. Twelve arrivals and eight departures per minute leave four more cars waiting each minute. After three minutes, twelve are waiting. Matching arrivals to departures keeps the line at twelve. Six arrivals and eight departures per minute reduce it by two each minute, clearing the backlog in six minutes.

The reel palette is sampled from the paper car. The windshield gives the background cream `#EADCBD`, the rear trim gives the lettering green `#2E4E33`, and the roof gives the headline marigold `#EEBD50`.

The reel uses [Raleway](https://fonts.google.com/specimen/Raleway) from Google Fonts, served locally under the [SIL Open Font License](../../brand/raleway-OFL.txt). The footer uses the [Instagram mark from Simple Icons](https://simpleicons.org/?q=instagram). Each caption block is centered in the space between its scene content and the footer. Factual credits appear below captions. The worked example has no source line.

The [ImageGen prompts](assets/imagegen-prompts.md) describe the new cutouts. Edit reel-cues.js for caption timings and reel.js for staging. The original 60-second cut is retained for comparison.

## Review check

The opening identifies the JB Causeway and asks why a queue grows backwards. The motion of the last car and a moving line of constant length reward a second look. The example explains why the difference between arrival and departure rates matters. Seeing a dated local advisory converted into countable time units gives commuters a reusable way to interpret a warning. The final action is to compare both [official camera views](https://onemotoring.lta.gov.sg/content/onemotoring/home/driving/traffic_information/traffic-cameras.html) before choosing a route.

### Check the pictograms

Run this in the paused web reel’s browser console. The frame at 37 seconds includes the key. The comparison frames include both flow rows and the waiting cars.

```js
(async()=>{
  await ready;
  const ctx = document.querySelector('canvas').getContext('2d');
  const original = ctx.drawImage;
  let count;
  ctx.drawImage = function(img,x,y,w,h) {
    if (/(gold|coral|teal)\.webp$/.test(img.src) && w > 0 && x >= 0 && x+w <= 720) count++;
    original.call(this,img,x,y,w,h);
  };
  try {
    for(const [seconds,expected] of [[37,25],[54,12],[58,4],[70,24],[102,28],[109,26],[112,24],[123,42]]) {
      count=0;
      frame(seconds);
      if(count!==expected)throw Error(seconds+'s: '+count+' cars, expected '+expected);
    }
    return 'Counts OK';
  } finally {ctx.drawImage=original;frame(0)}
})()
```
