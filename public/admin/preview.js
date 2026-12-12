/* Live preview in the editor, rendered with the site's own styles. */
CMS.registerPreviewStyle(new URL('preview.css', document.currentScript.src).href);

var WorkPreview = createClass({
  render: function () {
    var d = this.props.entry.get('data');
    var get = function (k) { return d.get(k); };
    var list = function (k) { var v = d.get(k); return v && v.toJS ? v.toJS() : []; };
    var cat = get('category') || '';
    var sections = list('sections').map(function (s, i) {
      return h('section', { className: 'cs-block', key: i },
        h('h2', {}, s.heading),
        h('div', { className: 'prose' }, s.body));
    });
    var facts = [['Client', get('client')], ['Year', get('year')], ['Role', list('role').join(', ')]]
      .filter(function (f) { return f[1]; })
      .map(function (f, i) { return h('div', { key: i }, h('dt', {}, f[0]), h('dd', {}, String(f[1]))); });
    return h('div', { className: 'wrap' },
      h('header', { className: 'cs-head' },
        h('p', { className: 'eyebrow' }, h('span', { className: 'number' }, cat)),
        h('h1', {}, get('title') || 'Untitled'),
        h('p', { className: 'lede' }, get('lead') || get('summary') || '')),
      h('dl', { className: 'fact-strip' }, facts),
      get('intention') ? h('section', { className: 'cs-block' }, h('h2', {}, 'The intention'), h('div', { className: 'prose' }, this.props.widgetFor('intention'))) : null,
      get('insight') ? h('section', { className: 'cs-block' }, h('h2', {}, 'The insight'), h('div', { className: 'prose' }, this.props.widgetFor('insight'))) : null,
      get('idea') ? h('section', { className: 'cs-block' }, h('h2', {}, 'The idea'), h('div', { className: 'prose' }, this.props.widgetFor('idea'))) : null,
      sections,
      get('contribution') ? h('section', { className: 'cs-block' }, h('h2', {}, 'My contribution'), h('div', { className: 'prose' }, this.props.widgetFor('contribution'))) : null
    );
  }
});
CMS.registerPreviewTemplate('work', WorkPreview);

var BlogPreview = createClass({
  render: function () {
    var d = this.props.entry.get('data');
    var tags = d.get('tags');
    tags = tags && tags.toJS ? tags.toJS() : [];
    var date = d.get('date');
    return h('article', { className: 'wrap post' },
      h('header', { className: 'cs-head' },
        h('p', { className: 'eyebrow' }, date ? String(date).slice(0, 10) : 'Date', d.get('draft') ? ' · Draft' : ''),
        h('h1', {}, d.get('title') || 'Untitled'),
        h('p', { className: 'lede' }, d.get('summary') || ''),
        tags.length ? h('ul', { className: 'tags tags--light' }, tags.map(function (t, i) { return h('li', { key: i }, t); })) : null),
      h('div', { className: 'post-body' }, this.props.widgetFor('body'))
    );
  }
});
CMS.registerPreviewTemplate('blog', BlogPreview);
