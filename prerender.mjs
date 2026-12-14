import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
const dist=path.resolve('dist');
const template=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const server=await import(pathToFileURL(path.join(dist,'server','entry-server.js')).href);
const routes=server.getRoutes();
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const plain=value=>value.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().replaceAll('&amp;','&').replaceAll('&#x27;',"'");
const wrap=(text,max)=>{const lines=[];let line='';for(const word of text.split(/\s+/)){if((line+' '+word).trim().length>max&&line){lines.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)lines.push(line);return lines;};

async function checkFeaturedImage(guide) {
 const imagePath=path.join(dist,guide.image);
 if(!fs.existsSync(imagePath)) throw new Error(`Missing featured image for ${guide.slug}`);
 const provenance=guide.imageProvenance;
 if(!provenance) return;

 const {width,height}=await sharp(imagePath).metadata();
 if(width!==1600||height!==900) throw new Error(`Featured image for ${guide.slug} must decode to 1600×900`);
 const [originalWidth,originalHeight]=provenance.originalDimensions??[];
 if(!(originalWidth>=1600&&originalHeight>=900)) throw new Error(`Featured image source too small for ${guide.slug}`);
 if(provenance.featuredType==='illustration') {
  const labels=[guide.imageAlt,guide.imageCredit];
  if(!labels.every(label=>/\billustration\b/i.test(label??''))) {
   throw new Error(`Featured illustration for ${guide.slug} needs an illustration label in its alt text and caption`);
  }
 }
}

fs.mkdirSync(path.join(dist,'share'),{recursive:true});
for(const route of routes){
 const html=server.render(route);const canonical=`https://www.gasfitter.ca${route}`;
 const heading=plain(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'Gas Fitter Canada');
 const metadata=server.corePageMetadata[route];
 const seoHeading=metadata?.title||heading;
 const title=`${seoHeading} | Gas Fitter Canada`;
 const editorial=server.editorialPosts.find(p=>`/${p.slug}/`===route);
 const isCity=heading.startsWith('Gas Fitter ');
 const description=metadata?.description||editorial?.description||plain(html.match(/<p class="lede">([\s\S]*?)<\/p>/)?.[1]||'Gas-project planning, independent guides and direct enquiry contacts. Confirm the scope and availability with the business accepting the work.');
 const key=route==='/'?'home':route.replace(/^\/+|\/+$/g,'').replaceAll('/','-');
 const ownImage=editorial?.useOriginalImage&&editorial.image;
 const share=route==='/'?'https://www.gasfitter.ca/share/home-v4.jpg':ownImage?`https://www.gasfitter.ca${editorial.image}`:`https://www.gasfitter.ca/share/${key}.jpg`;
 const shareAlt=route==='/'?'Gasfitter.ca — Gas lines. Fireplaces. Outdoor connections.':(ownImage&&editorial.imageAlt)||`${heading} — planning guide`;
 const byline=editorial?(editorial.date||'2026-09-29'):null;
 const points=server.planningPoints(heading);
 const lines=wrap(heading,36).slice(0,4);
 let art=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#102a43"/><rect x="0" width="16" height="630" fill="#ffbd7b"/><text x="58" y="64" fill="#ffbd7b" font-family="Arial,sans-serif" font-size="19" letter-spacing="3">GAS FITTER CANADA / ${editorial?'JOURNAL':isCity?'LOCAL PLANNING GUIDE':'PROJECT PLANNING'}</text>${lines.map((l,i)=>`<text x="58" y="${145+i*57}" fill="white" font-family="Arial,sans-serif" font-size="47" font-weight="700">${esc(l)}</text>`).join('')}${points.map((p,i)=>`<g transform="translate(${58+i*370},405)"><rect width="345" height="105" rx="12" fill="#193b50"/><circle cx="33" cy="34" r="17" fill="#ffbd7b"/><text x="33" y="40" text-anchor="middle" font-family="Arial,sans-serif" font-size="18" fill="#102a43">${i+1}</text><text x="20" y="80" font-family="Arial,sans-serif" font-size="21" fill="white">${esc(p)}</text></g>`).join('')}<text x="58" y="574" fill="#c9dfdf" font-family="Arial,sans-serif" font-size="19">${editorial?'A practical guide · Gasfitter.ca editorial':isCity?'Reference diagram · Not a local project photograph':'Plan the conversation. Confirm the work directly.'}</text></svg>`;
 if(route==='/'){
  fs.copyFileSync('public/images/gasfitter-home-share-v4.jpg',path.join(dist,'share','home-v4.jpg'));
  fs.copyFileSync('public/images/gasfitter-home-share-v4.jpg',path.join(dist,'share','home.jpg'));
 }else if(ownImage){
  await checkFeaturedImage(editorial);
 }else if(editorial?.slug==='fireplace-service-enquiry-observations-records'){
  fs.copyFileSync('public/images/fireplace-enquiry-records-share.jpg',path.join(dist,'share',key+'.jpg'));
 }else if(['bc-heat-pump-gas-furnace-planning','fortisbc-dual-fuel-rebate-gas-work'].includes(editorial?.slug)){
  fs.copyFileSync('public/images/bc-heat-pump-gas-furnace-planning.jpg',path.join(dist,'share',key+'.jpg'));
 }else if(editorial?.slug==='older-boiler-no-heat-burnaby-repair-assessment'){
  fs.copyFileSync('public/images/burnaby-boiler-service-share.jpg',path.join(dist,'share',key+'.jpg'));
 }else await sharp(Buffer.from(art)).jpeg({quality:88}).toFile(path.join(dist,'share',key+'.jpg'));
 const schema={'@context':'https://schema.org','@type':editorial?'Article':'WebPage',headline:seoHeading,name:seoHeading,description,url:canonical,inLanguage:'en-CA',...(editorial?{datePublished:editorial.publishedAt||byline,author:{'@type':'Organization',name:'Gasfitter.ca',url:'https://www.gasfitter.ca/'},publisher:{'@type':'Organization',name:'Gasfitter.ca',url:'https://www.gasfitter.ca/'},image:share,mainEntityOfPage:canonical}:{})};
 let page=template.replace('<!--app-html-->',html).replace(/<meta\s+(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g,'').replace(/<title>[\s\S]*?<\/title>/,`<title>${esc(title)}</title>`)
 .replace('<!--app-head-->',`<link rel="canonical" href="${canonical}"/><meta name="description" content="${esc(description)}"/><meta property="og:url" content="${canonical}"/><meta property="og:site_name" content="Gas Fitter Canada"/><meta property="og:type" content="${editorial?'article':'website'}"/><meta property="og:title" content="${esc(seoHeading)}"/><meta property="og:description" content="${esc(description)}"/><meta property="og:image" content="${share}"/><meta property="og:image:type" content="${ownImage&&editorial.image.endsWith('.png')?'image/png':'image/jpeg'}"/><meta property="og:image:width" content="${ownImage?(editorial.imageWidth||1280):1200}"/><meta property="og:image:height" content="${ownImage?(editorial.imageHeight||720):630}"/><meta property="og:image:alt" content="${esc(shareAlt)}"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${esc(seoHeading)}"/><meta name="twitter:description" content="${esc(description)}"/><meta name="twitter:image" content="${share}"/><meta name="twitter:image:alt" content="${esc(shareAlt)}"/><script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`);
 if(editorial?.slug==='fireplace-service-enquiry-observations-records') page=page.replace('</head>',`<meta property="article:published_time" content="${editorial.publishedAt}"/></head>`);
 if(editorial?.faqs?.length){const faq={'@context':'https://schema.org','@type':'FAQPage',mainEntity:editorial.faqs.map(x=>({'@type':'Question',name:x.question,acceptedAnswer:{'@type':'Answer',text:x.answer}}))};page=page.replace('</head>',`<script type="application/ld+json">${JSON.stringify(faq).replaceAll('<','\\u003c')}</script></head>`);}
 page=page.replace('</head>','<link rel="alternate" type="application/rss+xml" title="Gasfitter.ca journal updates" href="https://www.gasfitter.ca/feed.xml"/></head>');
 const target=path.join(dist,route==='/'?'':route);fs.mkdirSync(target,{recursive:true});fs.writeFileSync(path.join(target,'index.html'),page);
}
// Unknown URLs receive this static document with HTTP 404 after filesystem routing.
// Keep it outside getRoutes()/sitemap and omit a canonical to any real content page.
const notFoundTitle='Page not found | Gas Fitter Canada';
const notFoundDescription='This address could not be found. Explore gas-work planning, city guides, articles or the gas-line sketch planner.';
const notFoundPage=template.replace('<!--app-html-->',server.render('/404/'))
 .replace(/<meta\s+(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g,'')
 .replace(/<title>[\s\S]*?<\/title>/,`<title>${esc(notFoundTitle)}</title>`)
 .replace('<!--app-head-->',`<meta name="robots" content="noindex,follow"/><meta name="description" content="${esc(notFoundDescription)}"/><meta property="og:title" content="${esc(notFoundTitle)}"/><meta property="og:description" content="${esc(notFoundDescription)}"/><meta property="og:type" content="website"/><meta property="og:image" content="https://www.gasfitter.ca/share/home-v4.jpg"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${esc(notFoundTitle)}"/><meta name="twitter:description" content="${esc(notFoundDescription)}"/><meta name="twitter:image" content="https://www.gasfitter.ca/share/home-v4.jpg"/>`);
fs.writeFileSync(path.join(dist,'404.html'),notFoundPage);

const sitemap=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',...[...routes,"/gas-line-planner/"].map(route=>`<url><loc>https://www.gasfitter.ca${route}</loc></url>`),'</urlset>'].join('\n');
fs.writeFileSync(path.join(dist,'sitemap.xml'),sitemap);
const heroSource=JSON.parse(fs.readFileSync('markett/gasfitter-hero-v4.json','utf8'));fs.mkdirSync(path.join(dist,'images'),{recursive:true});fs.writeFileSync(path.join(dist,'images',heroSource.file),Buffer.from(heroSource.data,'base64'));
console.log(`prerendered ${routes.length} distinct routes and share images`);

// Start the feed with articles carrying an actual publication timestamp. Older archive dates remain untouched.
const feedItems=server.editorialPosts.filter(post=>post.publishedAt).sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
const feed=`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Gasfitter.ca journal updates</title><link>https://www.gasfitter.ca/blog/</link><description>Original project-planning guides. Earlier articles remain in the journal archive.</description><language>en-ca</language>${feedItems.map(post=>`<item><title>${esc(post.title)}</title><link>https://www.gasfitter.ca/${post.slug}/</link><guid isPermaLink="true">https://www.gasfitter.ca/${post.slug}/</guid><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate><description>${esc(post.description)}</description></item>`).join('')}</channel></rss>`;
fs.writeFileSync(path.join(dist,'feed.xml'),feed);


fs.writeFileSync(path.join(dist,'release-identity.json'),JSON.stringify({site:'gasfitter.ca',sourceCommit:process.env.VERCEL_GIT_COMMIT_SHA||process.env.GITHUB_SHA||'local-preview',builtAt:new Date().toISOString()}));

const dailySitemapPath=path.join(dist,"sitemap.xml");
fs.writeFileSync(dailySitemapPath,fs.readFileSync(dailySitemapPath,"utf8").replace("</urlset>",()=>"<url><loc>https://www.gasfitter.ca/what-to-do-if-you-smell-gas-at-home/</loc><lastmod>2026-11-24</lastmod></url>"+"</urlset>"));
const dailyHomePath=path.join(dist,"index.html");
fs.writeFileSync(dailyHomePath,fs.readFileSync(dailyHomePath,"utf8").replace("</body>",()=>"<section aria-label=\"Latest article\" style=\"max-width:1050px;margin:24px auto;padding:20px 5%;font-family:system-ui\"><a href=\"/what-to-do-if-you-smell-gas-at-home/\"><img src=\"https://ppdnkogmsfwhhknayolb.supabase.co/storage/v1/object/public/post-images/gasfitter.ca/what-to-do-if-you-smell-gas-at-home.png\" alt=\"Family standing outside their house on a winter evening while one person makes a phone call\" loading=\"lazy\" style=\"width:min(100%,400px);height:auto;border-radius:8px\"><h2>What to Do If You Smell Gas at Home in BC</h2></a><p>If you smell gas, the order matters: stop, get out, then call from outside. Here&#39;s FortisBC&#39;s advice for Lower Mainland homes, what happens when a technician arrives, and who fixes what afterward.</p></section>"+"</body>"));

// Owner-requested November26 reviewed editorial import.
fs.writeFileSync(path.join(dist,"sitemap.xml"),fs.readFileSync(path.join(dist,"sitemap.xml"),"utf8").replace("</urlset>",()=>"<url><loc>https://www.gasfitter.ca/tank-vs-tankless-gas-water-heaters/</loc><lastmod>2026-11-26</lastmod></url>"+"</urlset>"));

const nov26Feed=fs.readFileSync(path.join(dist,"feed.xml"),"utf8");const nov26Item=fs.readFileSync("public/feed.xml","utf8").match(/<item>[\s\S]*?<\/item>/)?.[0];if(nov26Item)fs.writeFileSync(path.join(dist,"feed.xml"),nov26Feed.replace("</description>","</description>"+nov26Item));

const relocatedGuide = {
  title: 'What Is a Direct-Vent Gas Fireplace and Why Does It Matter?',
  description: 'A direct-vent gas fireplace uses outdoor air for combustion and exhausts outdoors through an approved vent.',
  url: 'https://www.gasfitter.ca/what-is-a-direct-vent-gas-fireplace/',
  publishedAt: '2026-11-26T14:00:00Z',
};
const relocatedSitemapPath = path.join(dist, 'sitemap.xml');
const relocatedSitemap = fs.readFileSync(relocatedSitemapPath, 'utf8');
fs.writeFileSync(relocatedSitemapPath, relocatedSitemap.replace(
  '</urlset>',
  `<url><loc>${esc(relocatedGuide.url)}</loc><lastmod>2026-11-26</lastmod></url></urlset>`,
));
const relocatedFeedPath = path.join(dist, 'feed.xml');
const relocatedFeed = fs.readFileSync(relocatedFeedPath, 'utf8');
const relocatedFeedItem = `<item><title>${esc(relocatedGuide.title)}</title><link>${esc(relocatedGuide.url)}</link><guid isPermaLink="true">${esc(relocatedGuide.url)}</guid><pubDate>${new Date(relocatedGuide.publishedAt).toUTCString()}</pubDate><description>${esc(relocatedGuide.description)}</description></item>`;
fs.writeFileSync(relocatedFeedPath, relocatedFeed.replace('<item>', () => relocatedFeedItem + '<item>'));


// Explicit owner-directed November27 prepared-batch import; daily automation state and cap unchanged.
const nov27ImportUrl="https://www.gasfitter.ca/how-long-do-gas-furnaces-last/";
const nov27ImportSitemapPath=path.join(dist,"sitemap.xml");
const nov27ImportSitemap=fs.readFileSync(nov27ImportSitemapPath,"utf8");
if(!nov27ImportSitemap.includes(nov27ImportUrl))fs.writeFileSync(nov27ImportSitemapPath,nov27ImportSitemap.replace("</urlset>","<url><loc>https://www.gasfitter.ca/how-long-do-gas-furnaces-last/</loc><lastmod>2026-11-27</lastmod></url></urlset>"));
const nov27ImportFeedPath=path.join(dist,"feed.xml");const nov27ImportFeed=fs.readFileSync(nov27ImportFeedPath,"utf8");
if(!nov27ImportFeed.includes(nov27ImportUrl))fs.writeFileSync(nov27ImportFeedPath,nov27ImportFeed.replace("</channel>","<item><title>How Long Do Gas Furnaces Last?</title><link>https://www.gasfitter.ca/how-long-do-gas-furnaces-last/</link><guid isPermaLink=\"true\">https://www.gasfitter.ca/how-long-do-gas-furnaces-last/</guid><pubDate>Fri, 27 Nov 2026 14:00:00 GMT</pubDate><description>Most gas furnaces last about 15 to 20 years. What shortens or extends that, signs yours is near the end, and what replacement means in BC.</description></item></channel>"));

// Preserve every publication date while keeping combined editorial sources chronological.
{
 const feedPath=path.join(dist,'feed.xml');const xml=fs.readFileSync(feedPath,'utf8');const items=xml.match(/<item>[\s\S]*?<\/item>/g)||[];
 const sorted=items.map((item,index)=>({item,index,time:Date.parse(item.match(/<pubDate>([^<]+)<\/pubDate>/)?.[1]||'')})).sort((a,b)=>(b.time||0)-(a.time||0)||a.index-b.index).map(x=>x.item);
 fs.writeFileSync(feedPath,xml.replace(/<item>[\s\S]*?<\/item>/g,'').replace('</channel>',sorted.join('')+'</channel>'));
}
