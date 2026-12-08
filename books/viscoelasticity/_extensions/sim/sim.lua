-- Shortcode: {{< sim file="name" height="600" caption="Caption text" >}}
-- HTML output: embeds sims/name.html as an interactive frame.
-- PDF output:  inserts the static screenshot sims/name.png instead.

local function arg(kwargs, key, default)
  local v = kwargs[key]
  if v == nil then return default end
  local s = pandoc.utils.stringify(v)
  if s == "" then return default end
  return s
end

local function esc(s)
  return (s:gsub("&", "&amp;"):gsub('"', "&quot;"):gsub("<", "&lt;"):gsub(">", "&gt;"))
end

return {
  ["sim"] = function(args, kwargs, meta)
    local file = arg(kwargs, "file", "")
    local height = arg(kwargs, "height", "600")
    local caption = arg(kwargs, "caption", "")
    if file == "" then
      return pandoc.Para({ pandoc.Strong({ pandoc.Str("[sim: missing file=...]") }) })
    end
    if quarto.doc.is_format("html") then
      local html = '<figure class="sim">'
        .. '<iframe src="sims/' .. esc(file) .. '.html?v=' .. os.time() .. '" style="height:' .. esc(height) .. 'px" loading="lazy" title="' .. esc(caption) .. '"></iframe>'
        .. '<figcaption>' .. esc(caption) .. '</figcaption></figure>'
      return pandoc.Blocks({ pandoc.RawBlock("html", html) })
    else
      local text = caption .. " (Interactive version on the website.)"
      local img = pandoc.Image({}, "sims/" .. file .. ".png", "", pandoc.Attr("", {}, { { "width", "90%" } }))
      return pandoc.Blocks({ pandoc.Figure(pandoc.Plain({ img }), { long = { pandoc.Plain(pandoc.Inlines(text)) } }) })
    end
  end
}
