import { ChangeDetectionStrategy, Component, inject, effect, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { blogArticleUrlPath, urlPathsFor } from '../i18n/route-map';
import { articlesFor } from './blog-data';

@Component({
  selector: 'app-blog-index',
  imports: [RouterLink],
  templateUrl: './blog-index.html',
  styleUrl: './blog.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogIndex {
  lang = inject(LangService);
  private seo = inject(SeoService);

  readonly articles = computed(() => {
    const lang = this.lang.current();
    return articlesFor(lang).flatMap(article => {
      const content = article.locales[lang];
      // articlesFor already filtered these out; the guard keeps the types honest.
      return content !== undefined ? [{ id: article.id, content }] : [];
    });
  });

  /**
   * In-app path of an article in the current language, built by the route map like
   * every other address; null (a link without address) where it has no version here.
   */
  articlePath(id: string): string | null {
    const path = blogArticleUrlPath(id, this.lang.current());
    return path === undefined ? null : '/' + path;
  }

  constructor() {
    effect(() => {
      const t = this.lang.t();
      this.seo.update({
        title: t.meta.blogTitle,
        description: t.meta.blogDesc,
        lang: this.lang.current(),
        paths: urlPathsFor('blog'),
      });
    });
  }
}
