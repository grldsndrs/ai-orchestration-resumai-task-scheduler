export class PhysicsCore {
    static assertBus(bus) {
        if (!bus || bus.length !== 96) {
            throw new Error(`Invalid Bus Size`);
        }
    }
    
    static findStrategicSlot(bus, durationSlots, graduation, startSlot) {
        const preferredStart = graduation?.softStart !== undefined ? Math.max(startSlot, graduation.softStart) : startSlot;
        return this.findGap(bus, preferredStart, durationSlots);
    }

    static findGap(bus, startSlot, duration) {
        for (let i = startSlot; i <= bus.length - duration; i++) {
            let clear = true;
            for (let j = 0; j < duration; j++) {
                if (bus[i + j] !== null) {
                    clear = false;
                    break;
                }
            }
            if (clear) return i;
        }
        // Fallback to searching earlier if preferred start cannot be met
        if (startSlot > 0) {
            for (let i = 0; i <= startSlot - duration; i++) {
                let clear = true;
                for (let j = 0; j < duration; j++) {
                    if (bus[i + j] !== null) {
                        clear = false;
                        break;
                    }
                }
                if (clear) return i;
            }
        }
        return -1;
    }
}
