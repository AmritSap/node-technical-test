const getRSSFeed = require("./rss-parser");
const { convertISODateToAEST } = require("./format-iso-date-to-AEST");

const podcastProcessor = async (sort) => {
  try {
    const rssSource =
      "https://www.nasa.gov/rss/dyn/Houston-We-Have-a-Podcast.rss";
    const rss = await getRSSFeed(rssSource);

    // Validate RSS feed structure
    if (!rss?.items || !Array.isArray(rss.items)) {
      throw new Error("Invalid RSS feed format");
    }

    // Process all episodes first
    const allEpisodes = rss.items.map((item) => ({
      title: item.title,
      audioUrl: item.enclosure?.url,
      publishedDate: convertISODateToAEST(item.pubDate),
      originalDate: new Date(item.pubDate), // Store for accurate sorting
    }));

    // Sort based on order parameter
    const sortedEpisodes = [...allEpisodes].sort((a, b) => {
      return sort === "dsc"
        ? b.originalDate - a.originalDate
        : a.originalDate - b.originalDate;
    });

    // Take first 10 episodes after sorting
    const episodes = sortedEpisodes.slice(0, 10).map((episode) => ({
      title: episode.title,
      audioUrl: episode.audioUrl,
      publishedDate: episode.publishedDate, // Already converted to AEST
    }));

    return {
      title: rss.title,
      description: rss.description,
      episodes,
    };
  } catch (error) {
    console.error("Failed to process podcast feed:", error);
    throw new Error("Unable to retrieve podcast episodes");
  }
};

module.exports = { podcastProcessor };
