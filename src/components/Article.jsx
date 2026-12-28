import { useEffect } from 'react';
import { formatDate } from '../lib/date';

const BASE = import.meta.env.BASE_URL;

export default function Article({ post }) {
  useEffect(() => {
    document.title = `${post ? post.title : 'Article not found'} | Ishaan Agarwal`;
  }, [post]);

  if (!post) {
    return (
      <div className="tile article">
        <h1>That article isn't here</h1>
        <p>It may have moved or been renamed. <a href={`${BASE}#writing`}>See all writing</a></p>
      </div>
    );
  }
  return (
    <article className="tile article">
      <h1>{post.title}</h1>
      <p className="lead">{post.summary}</p>
      <p className="when">{post.draft ? <span className="draft">Private draft</span> : post.date && formatDate(post.date)}</p>
      {/* Written by Ishaan in this repo, so the HTML is trusted */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.html }} />
      <p><a href={`${BASE}#writing`}>All writing</a></p>
    </article>
  );
}
