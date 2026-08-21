# Ordinals implementation notes

BRC-369 relies on standard Ordinals capabilities:

- Parent/child provenance allows an inscription holder to create child inscriptions.
- Parent relationships must be declared when the child is created and cannot be attached retroactively.
- Recursive `/content/<INSCRIPTION_ID>` paths allow HTML and JavaScript inscriptions to load other inscription content.
- Recursive `/r/children/<INSCRIPTION_ID>` endpoints allow the runtime to resolve child order and active state.

Official references:

- https://docs.ordinals.com/inscriptions/provenance.html
- https://docs.ordinals.com/inscriptions/recursion.html
- https://docs.ordinals.com/guides/wallet.html
