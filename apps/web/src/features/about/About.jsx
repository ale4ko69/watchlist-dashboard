import { Link } from 'react-router';
import { Card, Typography } from '@heroui/react';
import { InfoCircle } from '@untitledui/icons/InfoCircle';

export function About() {
  return (
    <article className="page about-page">
      <Typography.Heading level={2} className="page-title"><InfoCircle aria-hidden="true" />About</Typography.Heading>
      <Card className="about-content"><Typography.Prose>
      <h3>Compare watchlists in one place</h3>
      <p>A coordinator in a small investment group compares members' watchlists to see who follows each instrument and where their interests overlap.</p>
      <p>The demo replaces a manual comparison with an overview of instruments and their followers. Members, instruments and markets shown here are fictional.</p>
      <h3>Try the demo</h3>
      <ol>
        <li>Open the Watchlist menu, download the demo CSV and open <Link to="/members">Members</Link>.</li>
        <li>Select Max and import the file. A valid file replaces Max's list. A rejected file leaves the previous list intact and shows the errors.</li>
        <li>Open <Link to="/">Dashboard</Link>, filter by Max and Shared, and find LUMA. Both Anna and Max follow it.</li>
      </ol>
      <p>Shared means at least two members follow an instrument. New marks an instrument first introduced by the latest successful import in your session.</p>
      <p>Each browser session has its own changes. Changes can reset when the server restarts.</p>
      </Typography.Prose></Card>
    </article>
  );
}
