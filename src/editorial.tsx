import React from 'react';
import { fortisbcPosts } from './fortisbc-rebates';
import vancouverGuides from './vancouver-guides.json';
import { bcHeatPumpPosts } from './bc-heat-pump';
import { noHeatPosts } from './no-heat';
import { firstFrostPosts } from './first-frost';
import { planningGuides } from './planning-guides';

export const editorialPosts = [
  ...fortisbcPosts,
  ...vancouverGuides.map(guide => ({
    ...guide,
    body: <><figure style={guide.imageProvenance?{margin:'24px 0'}:undefined}><img src={guide.image} alt={guide.imageAlt} width={guide.imageWidth||1280} height={guide.imageHeight||720} style={{width:'100%',height:'auto',borderRadius:16}}/><figcaption>{guide.imageCredit}</figcaption></figure>
      {guide.intro.map(p=><p key={p}>{p}</p>)}
      <p><a href="/gas-line-planner/">Open the gas-line sketch planner →</a></p>
      {guide.sections.map(section=><React.Fragment key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map(p=><p key={p}>{p}</p>)}</React.Fragment>)}
      <h2>Frequently asked questions</h2>{guide.faqs.map(faq=><React.Fragment key={faq.question}><h3>{faq.question}</h3><p>{faq.answer}</p></React.Fragment>)}
      <h2>Sources and next steps</h2><ul>{guide.sources.map(source=><li key={source.url}><a href={source.url}>{source.label}</a></li>)}</ul>
      <p><a href="/gas-line-planner/">Prepare your sketch</a> · <a href="/compare-gas-fitting-quotes-bc/">Compare gas-fitting quotes</a> · <a href="/gas-work-handover-records-bc/">Keep handover records</a></p>
    </>
  })),
  {
    slug: "fireplace-service-enquiry-observations-records",
    title: "Before a Fireplace Service Enquiry: Separate Observations from Diagnosis",
    description: "Prepare a concise fireplace-service brief with existing records, a clear description and an agreed next question. Includes a related BeeWarm Valor Portrait 530 resource.",
    date: '2026-10-29',
    publishedAt: "2026-10-29T13:05:29.116297-07:00",
    image: '/images/fireplace-enquiry-records-scene.svg',
    body: <><figure><img src="/images/fireplace-enquiry-records-scene.svg" alt="Original conceptual fireplace beside a household service-record clipboard" width="1200" height="630" style={{width:'100%',height:'auto',borderRadius:16}}/><figcaption>Original Gasfitter.ca concept illustration, not a Valor product photograph, customer installation or diagnostic finding.</figcaption></figure><h2>A clearer first conversation</h2><p>A useful fireplace-service enquiry begins with what you already know, not with a diagnosis borrowed from a different appliance. This original Gasfitter.ca guide focuses on preparing the conversation: existing records, the observation you want to discuss and the next action to confirm. It does not identify a fault, establish service availability or replace an assessment of the actual equipment. You do not need to collect every possible detail before asking which information would be useful.</p><h2>Write the observation in ordinary language</h2><p>Describe what you noticed, when you noticed it and whether it was a one-time event or something you have observed more than once. Keep the description separate from your interpretation. “I noticed a signal while using the normal control” and “the receiver needs replacing” are different statements. The first describes an observation; the second proposes a diagnosis that has not been established. If you are unsure of the wording, say so rather than selecting a technical label because it sounds plausible.</p><figure className="gas-records-strip"><picture><source media="(max-width:600px)" srcSet="/images/fireplace-enquiry-records-strip-1-phone.svg"/><img src="/images/fireplace-enquiry-records-strip-1.svg" width="1200" height="150" alt="OBSERVE WITHOUT GUESSING" loading="lazy" style={{width:"100%",height:"auto"}}/></picture><figcaption>Original Gasfitter.ca enquiry-planning illustration.</figcaption></figure><h2>Use the records you already have</h2><p>Look for an existing invoice, owner’s manual, equipment list or previous service note. Send the make and model only if the record actually identifies them. A photograph of the front of a fireplace may help explain which unit you mean, but it does not establish the exact model or internal configuration. Ask the recipient which identifying information is needed and how it can be supplied safely. Do not dismantle equipment, remove sealed components or reproduce a problem for the sake of creating an enquiry.</p><h2>For a Valor Portrait 530 question, use model-specific reading</h2><p>BeeWarm has published a <a href="https://beewarm.ca/valor-portrait-530-battery-signals-vancouver/">Valor Portrait 530 battery-signal guide for Vancouver readers</a>. It is a related, model-specific resource, linked here with direct credit rather than copied into a general gas-service article. Check that your existing records identify the relevant equipment before treating a model name as applicable. Keep any unresolved identification question visible. Reading a guide does not turn an observation into a confirmed fault or a service appointment.</p><figure className="gas-records-strip"><picture><source media="(max-width:600px)" srcSet="/images/fireplace-enquiry-records-strip-2-phone.svg"/><img src="/images/fireplace-enquiry-records-strip-2.svg" width="1200" height="150" alt="PREPARE THE RIGHT RECORD" loading="lazy" style={{width:"100%",height:"auto"}}/></picture><figcaption>Original Gasfitter.ca enquiry-planning illustration.</figcaption></figure><h2>Keep the household and building handover clear</h2><p>For a condo or strata property, identify who is making the enquiry and who can coordinate access. Discuss any required building arrangements with the responsible manager. Keep keys, access codes, resident health information and other private details out of a broadly circulated message. The first enquiry can identify an access question without publishing the answer. A service provider can then explain what it needs for the next stage, and the people involved can agree how to share it.</p><h2>Ask for the next step, not an assumed outcome</h2><p>End with a specific question: which record should I send, can you review this equipment, or what is the next step to discuss an assessment? Ask the business accepting the work to confirm the scope, price basis, availability and any remaining questions. An acknowledgement, an offered time and a confirmed arrangement are different stages. Keep the reply with the original brief so that the next person helping with the property can see what was actually agreed.</p><figure className="gas-records-strip"><picture><source media="(max-width:600px)" srcSet="/images/fireplace-enquiry-records-strip-3-phone.svg"/><img src="/images/fireplace-enquiry-records-strip-3.svg" width="1200" height="150" alt="A CLEAR NEXT STEP" loading="lazy" style={{width:"100%",height:"auto"}}/></picture><figcaption>Original Gasfitter.ca enquiry-planning illustration.</figcaption></figure><h2>Give each enquiry its intended recipient</h2><p>Gasfitter.ca project enquiries continue to go to <a href="mailto:colin@gasfitter.ca">Colin at Gasfitter.ca</a>. BeeWarm’s model resource identifies its own service contact, Robert Hamilton, for an enquiry to that business. Keep the recipient visible when forwarding a guide; a useful reading link does not transfer an existing booking or change who is responsible for a project. Confirm an arrangement directly with the business that will undertake the work.</p><h2>Keep a small record after the conversation</h2><p>Save the original observation, the identifying documents you shared, the response and the agreed next action. If information changes, add the correction rather than leaving competing versions in several messages. Keep an unconfirmed point labelled as a question. After work is agreed and completed, add the appropriate service record to the same folder. For the broader project stage, continue with <a href="/compare-gas-fitting-quotes-bc/">comparing gas-fitting quotes</a> and <a href="/gas-work-handover-records-bc/">records to request at handover</a>.</p><aside style={{background:'#173c4c',color:'#fff',padding:'18px 22px',borderRadius:10,marginTop:28}}><small>ADVERTISEMENT · INDUSTRY ARMY MARKETING</small><p style={{color:'inherit'}}>Make useful service information easier to find.</p><a style={{color:'#ffd6a7',textDecoration:'underline'}} href="https://www.industryarmymarketing.com/contact" rel="sponsored">Discuss your business with IAM ↗</a></aside></>
  },

  {
    slug: 'extend-patio-season-gas-heater',
    title: 'Getting Cold Out? Extend Your Patio Season with the Right Heater',
    description: 'Keep enjoying your outdoor space: compare patio-heater options, plan a gas connection and check clearances, ventilation and strata approvals before buying.',
    date: '2026-10-19',
    image: '/images/patio-heating-guide.svg',
    body: <>
      <figure><img src="/images/patio-heating-guide.svg" alt="Gasfitter.ca illustrated patio-heating planning guide" width="1200" height="630" style={{width:'100%',height:'auto',borderRadius:16}}/><figcaption>Patio heating: plan the space, supply and clearances. Concept illustration, not an installation drawing.</figcaption></figure>
      <p>Getting cold out does not have to mean putting the patio furniture away. A suitable outdoor heater can make a cool evening more comfortable, whether you are sharing dinner, having a coffee or staying outside a little longer. Start with where people sit and how the space is used, then choose equipment suited to that setting.</p>
      <h2>Heat the seating area you actually use</h2>
      <p>Bring the contractor photos, approximate patio dimensions and the location of your table or seating. Include the roof, awnings, walls, screens and nearby doors. Ask how the proposed heater will serve the seating area in typical conditions. A large advertised heat output alone does not establish whether a heater will suit your patio.</p>
      <h2>Portable propane, fixed gas or electric?</h2>
      <p>A portable propane heater offers flexibility where its instructions and the site allow it, but cylinder storage and handling need a plan. A fixed natural-gas heater needs a suitable gas supply and professional installation. An electric radiant heater may also be worth considering; ask a qualified electrical contractor about the circuit and outdoor installation requirements. Compare the complete installation and operating arrangements rather than just the purchase price.</p>
      <h2>An existing barbecue outlet is a starting point, not an answer</h2>
      <p>Do not assume a nearby gas outlet has the capacity or correct connection for another appliance. Give a licensed gas contractor the proposed heater model and the other appliances using the supply. Have them assess capacity, routing, controls and any required changes. Avoid improvised adapters or attempting a fuel conversion yourself.</p>
      <h2>A covered patio needs particular attention</h2>
      <p>Outdoor gas heaters belong outdoors. Adding glazing, screens or temporary walls can change whether a space is suitable. Do not use an outdoor patio heater in a garage or enclosed room. Follow the specific appliance instructions for ventilation, mounting and clearance from furniture, roofing and other combustible materials; there is no single clearance suitable for every heater.</p>
      <p>Technical Safety BC explains the fire and carbon monoxide risks of incorrect patio-heater use in its <a href="https://blog.technicalsafetybc.ca/warming-patio-heaters-what-british-columbians-need-know-stay-safe?hs_amp=true">patio-heater safety guide</a>. Its <a href="https://www.technicalsafetybc.ca/regulatory-resources/regulatory-notices/information-bulletin-gas-fired-heaters-used-indoors">gas-fired heater bulletin</a> addresses covered and partially enclosed spaces. Have the actual setting assessed before choosing equipment.</p>
      <h2>For strata patios and commercial spaces, ask first</h2>
      <p>Check applicable strata bylaws and obtain any necessary written approval before ordering equipment or changing shared building elements. For a restaurant or other business, confirm local patio and fire requirements as well as the installation scope. Ask the contractor which authority handles the address and who arranges required permits. Technical Safety BC’s <a href="https://www.technicalsafetybc.ca/technologies/gas/installation-permits">gas permit guidance</a> is a useful starting point in BC.</p>
      <h2>Get a quote that covers the whole project</h2>
      <ul><li>The selected heater model, fuel and intended position.</li><li>Supply assessment, piping or electrical work and installation.</li><li>Mounting, access and any building repairs outside the heater installation.</li><li>Permit responsibilities, commissioning and operating instructions.</li><li>Maintenance, warranty terms and any exclusions.</li></ul>
      <p>Send your city, patio photos and the heater model you are considering to <a href="mailto:colin@gasfitter.ca?subject=Patio%20heater%20project">Colin at Gasfitter.ca</a> to start the conversation. Confirm the contractor, scope, price and availability directly before booking.</p>
      <p>Next: <a href="/compare-gas-fitting-quotes-bc/">compare gas-fitting quotes</a> and <a href="/gas-work-handover-records-bc/">know which records to keep after installation</a>.</p>
    </>
  },

  ...bcHeatPumpPosts,
  ...noHeatPosts,
  ...firstFrostPosts,
  {
    slug: 'compare-gas-fitting-quotes-bc',
    title: 'How to Compare Gas-Fitting Quotes in BC',
    description: 'A homeowner checklist for comparing contractor credentials, scope, permit responsibilities and exclusions before booking gas work in British Columbia.',
    body: <>
      <p>Two gas-fitting quotes can describe the same appliance and still cover very different jobs. Before choosing a price, give each contractor the same short project brief: your municipality, property type, appliance model if selected, what is changing, and when other renovation work is scheduled. Ask for an assessment where the existing installation needs to be checked.</p>
      <h2>Verify who is accepting the work</h2>
      <p>Ask for the contracting business name and gas contractor licence number. Technical Safety BC’s <a href="https://www.technicalsafetybc.ca/regulatory-resources/licensed-contractor-guide">registry guide</a> explains how to search by name or licence, review the authorized scope, and check an individual’s certification separately. A website badge or a verbal assurance is not the same as checking the current record. If names differ between the quote and registry, have the contractor explain the relationship before agreeing to proceed.</p>
      <h2>Compare the scope line by line</h2>
      <p>Use the following questions as a comparison worksheet. These are planning prompts, not a claim that every project needs every item:</p>
      <ul><li>Is the appliance supplied, installed, or both? Is the exact model identified?</li><li>Does the quote include assessment of existing gas supply and venting, and how are necessary changes priced?</li><li>Who handles electrical work, access openings, patching, disposal and cleanup?</li><li>What assumptions could trigger an additional charge, and must changes be approved in writing?</li><li>What labour and product warranty terms are included, and who handles a service call?</li></ul>
      <h2>Put permit responsibility in writing</h2>
      <p>Ask which authority handles the address, who obtains any required permit, and which completion records you will receive. Technical Safety BC’s <a href="https://www.technicalsafetybc.ca/technologies/gas/installation-permits">gas installation permit page</a> identifies municipalities that administer their own permits. Do not assume a permit process described for one BC city applies everywhere in Canada.</p>
      <h2>Choose a complete, understandable proposal</h2>
      <p>A useful quote separates confirmed work from allowances and unresolved questions. Request clarification when a lower total leaves out work another contractor included. Keep the accepted scope and written changes together so the final invoice can be compared with what you agreed to. Gas-line sizing, testing, connections and appliance commissioning belong with qualified professionals; this worksheet is for choosing and briefing them.</p>
      <p>Next: <a href="/gas-work-handover-records-bc/">the records to request at handover</a>.</p>
    </>
  },
  {
    slug: 'gas-work-handover-records-bc',
    title: 'Gas Work Finished? The Handover Records to Request in BC',
    description: 'Keep a practical record of your gas installation: scope, appliance details, permit information, completion documents and maintenance guidance.',
    body: <>
      <p>When an installation is finished, a tidy job folder helps you understand what was changed and gives the next service contractor a useful starting point. Arrange the handover while booking the work, rather than trying to reconstruct it months later. This checklist is for household recordkeeping, not a homeowner inspection or a certificate of safety.</p>
      <h2>Record the equipment and agreed work</h2>
      <p>Keep the accepted quote, approved changes and final invoice together. Ask the contractor to identify the installed appliance model and serial number, the work completed, and any items outside the agreed scope. Save the manufacturer’s operating and maintenance instructions in a place everyone responsible for the home can find. A concise equipment list is more useful than a folder of unexplained photographs.</p>
      <h2>Ask which completion document applies</h2>
      <p>For work administered by Technical Safety BC, its <a href="https://www.technicalsafetybc.ca/technologies/gas/gas-assessments">gas assessment guidance</a> describes a risk-based process. An accepted declaration may conclude the assessment without a physical or remote inspection and without a Certificate of Inspection; physical and remote inspections produce a certificate. Ask the permit holder which outcome applies and for the corresponding available documentation. An absent site visit does not, by itself, tell you whether the process is complete.</p>
      <p>Some municipalities administer their own gas permits. Confirm the applicable authority using the <a href="https://www.technicalsafetybc.ca/technologies/gas/installation-permits">permit guidance</a>, then ask that authority or your contractor about its records and outstanding requirements. Avoid describing work as “inspected” unless the documentation supports that description.</p>
      <h2>Leave with a clear service plan</h2>
      <ul><li>Who should you contact for an equipment fault or a warranty question?</li><li>What maintenance does the manufacturer specify, and which work requires a professional?</li><li>Are any deficiencies, return visits or documents still outstanding?</li><li>Where are the operating instructions, warranty information and service history stored?</li></ul>
      <p>Ask the contractor to demonstrate normal user controls and explain the manufacturer’s safety instructions. Do not remove covers, alter settings intended for technicians, or perform gas tests to “double-check” the job yourself.</p>
      <h2>Make the folder usable later</h2>
      <p>Name documents by appliance and date. Add each future service invoice and any changes to the installation. For a strata property, coordinate relevant records with the responsible manager rather than assuming everything belongs to the individual owner. If something remains unresolved, record the question and the agreed next action; paperwork should clarify the status, not hide unfinished work.</p>
      <p>Planning the project first? Read <a href="/compare-gas-fitting-quotes-bc/">how to compare gas-fitting quotes</a>.</p>
    </>
  },
  ...planningGuides.map(guide => ({
    slug: guide.slug, title: guide.title, description: guide.description,
    body: <>{guide.sections.map(section => <React.Fragment key={section.heading}><h2>{section.heading}</h2><p>{section.text}</p></React.Fragment>)}<h2>Further reading</h2><ul>{guide.sources.map(source => <li key={source.url}><a href={source.url}>{source.label}</a></li>)}</ul><p><a href="/compare-gas-fitting-quotes-bc/">Compare contractor quotes</a> · <a href="/gas-work-handover-records-bc/">Keep your handover records</a></p></>
  }))
];

