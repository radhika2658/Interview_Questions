function deduplicateEvents(events, windowMs){
    const lastSeend = new Map();
    const result = [];
    for(const event of events){
        const lastSeen = lastSeend.get(event.id) || 0;
        if(event.timestamp - lastSeen >= windowMs){
            result.push(event);
            lastSeend.set(event.id, event.timestamp);
        }   

    }
    return result;
}
// Export the function for testing and external usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { deduplicateEvents };
}

// If this file is executed directly, run a small example
if (require && require.main === module) {
    const events = [
        {id: 1, timestamp: 1000},
        {id: 2, timestamp: 1500},
        {id: 1, timestamp: 2000},
        {id: 1, timestamp: 4000},
        {id: 2, timestamp: 5000},
    ];
    const windowMs = 2000;
    console.log(deduplicateEvents(events, windowMs));
}
