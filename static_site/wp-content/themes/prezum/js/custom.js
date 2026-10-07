
$(function () {
    $(".rslides").responsiveSlides({
        auto: true,
        speed: 300,
        timeout: 4000,
        pager: false,
        nav: true,
        prevText: "Prev",
        nextText: "Next",
        random: false,
        pause: false,
        namespace: "centered-btns"
    });

});

$(function () {
    $('a[rel*=leanModal]').leanModal({
        top: 136
    });
});


$('form').submit(function() {
        var error = {
            phone: false,
            email: false
        };
        var success = true;

        var input_phone = $(this).find('input[name="phone"]');
        var input_email = $(this).find('input[name="email"]');

        input_phone.removeClass('has-error');
        input_email.removeClass('has-error');

        if (input_phone.val().length == 0 && input_email.val().length == 0) {
            error.phone = true;
            error.email = true;
        }

        if (input_email.val().length > 0) {
            if (!IsEmail(input_email.val())) {
                error.email = true;
            }
        }

        var el = $(this);

        $.each(error, function(value, key) {
           if (key == true) {
               el.find('input[name="' + value + '"]').addClass('has-error');
               success = false;
           }
        });

        if (success) {
            params = $(this).serializeArray();
            params.push({
                'name' : 'form',
                'value' :$(this).attr('id')
            });

            console.log(params);

            $.post('callback.php', params, function(data) {
               alert(data);
            });
        }

        return false;
    });