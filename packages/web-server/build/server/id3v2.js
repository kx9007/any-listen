// ../../../node_modules/.pnpm/music-metadata@13.0.2/node_modules/music-metadata/lib/tokens/id3v2.js
/**
* The picture type according to the ID3v2 APIC frame.
* Ref: https://id3.org/id3v2.3.0#Attached_picture
*/
var AttachedPictureType = {
	0: "Other",
	1: "32x32 pixels 'file icon' (PNG only)",
	2: "Other file icon",
	3: "Cover (front)",
	4: "Cover (back)",
	5: "Leaflet page",
	6: "Media (e.g. label side of CD)",
	7: "Lead artist/lead performer/soloist",
	8: "Artist/performer",
	9: "Conductor",
	10: "Band/Orchestra",
	11: "Composer",
	12: "Lyricist/text writer",
	13: "Recording Location",
	14: "During recording",
	15: "During performance",
	16: "Movie/video screen capture",
	17: "A bright coloured fish",
	18: "Illustration",
	19: "Band/artist logotype",
	20: "Publisher/Studio logotype"
};
var attachedPictureTypes = AttachedPictureType;
function attachedPictureType(typeId) {
	return attachedPictureTypes[typeId];
}
function ensureAvailable(buffer, offset, length) {
	if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length < 0 || offset + length > buffer.length) throw new RangeError(`Cannot read ${length} byte(s) at offset ${offset} from a ${buffer.length}-byte buffer`);
}
/**
* 28-bit (representing up to 256 MB) integer, with the most significant bit of
* each byte cleared to avoid false sync signals: 4 * %0xxxxxxx
*/
var UINT32SYNCSAFE = {
	len: 4,
	get(buffer, offset) {
		ensureAvailable(buffer, offset, UINT32SYNCSAFE.len);
		return buffer[offset + 3] & 127 | buffer[offset + 2] << 7 | buffer[offset + 1] << 14 | buffer[offset] << 21;
	},
	put(buffer, offset, value) {
		ensureAvailable(buffer, offset, UINT32SYNCSAFE.len);
		if (!Number.isSafeInteger(value) || value < 0 || value > 0xfffffff) throw new RangeError(`Sync-safe integer must be between 0 and 268435455, got ${value}`);
		buffer[offset] = value >>> 21 & 127;
		buffer[offset + 1] = value >>> 14 & 127;
		buffer[offset + 2] = value >>> 7 & 127;
		buffer[offset + 3] = value & 127;
		return offset + UINT32SYNCSAFE.len;
	}
};
Object.defineProperty(exports, "AttachedPictureType", {
	enumerable: true,
	get: function() {
		return AttachedPictureType;
	}
});
Object.defineProperty(exports, "UINT32SYNCSAFE", {
	enumerable: true,
	get: function() {
		return UINT32SYNCSAFE;
	}
});
Object.defineProperty(exports, "attachedPictureType", {
	enumerable: true,
	get: function() {
		return attachedPictureType;
	}
});
