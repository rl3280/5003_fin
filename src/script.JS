// src/script.js - Minimal CSV Card Loader for LAMBOOZLED! 

// 1. Fetch card\_annotation.csv relative to src/index.html 

fetch('../dat/card\_annotation.csv') 
 .then(response => response.text()) 
 .then(csvText => {
    const container = document.getElementById('action-cards-container'); 
    const lines = csvText.trim().split('\\n'); 
    if (lines.length &lt; 2) return; 
    
    // 2. Parse column names from the first header line 

    const headers = lines[0].split(',').map(h =&gt; h.trim().toLowerCase().replace(/^"|"$/g, '')); 
    const classIdx = headers.indexOf('card\_class'); 
    const idIdx = headers.indexOf('card\_id'); 
    const balloonIdx = headers.indexOf('balloon'); 
    const directionIdx = headers.indexOf('direction'); 
    
    let htmlBuffer = ''; 
    
    // 3\. Loop through rows (skipping header) 
    
    for (let i = 1; i &lt; lines.length; i++) { 
        if (!lines[i].trim()) continue; 
        // Handle quoted fields containing commas 
        const columns = lines[i].match(/(".\*?"|[^",]+)(?=\\s\*,|\\s\*$)/g) || lines[i].split(','); 
        const cleanCols = columns.map(c =&gt; c.trim().replace(/^"|"$/g, '')); 
        
        // 4\. Filter for Action Cards 
        
        if (cleanCols[classIdx] === 'Action') { 
            const cardId = cleanCols[idIdx] || ''; 
            const balloon = cleanCols[balloonIdx] || ''; 
            const direction = cleanCols[directionIdx] || ''; 
            
            // Build HTML card template 
             
            htmlBuffer += \` 
             <article class="card-media" data-card-id=${cardId}>
              <div class="card-media">  
              
              <h2>${balloon}</h2> </div> <div> <p>${direction}</p> </div> </article> \`; } } // 5\. Inject generated cards into container container.innerHTML = htmlBuffer; }) .catch(err =&gt; { console.error('Error fetching card\_annotation.csv:', err); });