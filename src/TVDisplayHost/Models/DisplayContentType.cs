namespace TVDisplayHost.Models
{
    /// <summary>
    /// Supported content categories rendered inside <c>DisplayContentHost</c>.
    /// Phase 1 ships with <see cref="Welcome"/> and <see cref="Blank"/> active;
    /// remaining values define the contract for Phase 2+ external producers.
    /// </summary>
    public enum DisplayContentType
    {
        Blank = 0,
        Welcome = 1,
        Text = 2,
        Image = 3,
        Video = 4,
        Html = 5,
        Dashboard = 6,
        Custom = 7
    }
}
